// "use node";

import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { PRIX_NUTRIKA } from "../lib/constants";
import { getProfileRef, markProfilePaidRef, recordPaymentRef, lookupPromoCodeRef, incrementPromoUsageRef } from "./refs";

const GENIUSPAY_BASE = "https://geniuspay.ci/api/v1/merchant";

function geniusPayHeaders() {
  const apiKey = process.env.GENIUSPAY_API_KEY;
  const apiSecret = process.env.GENIUSPAY_API_SECRET;
  if (!apiKey || !apiSecret) {
    throw new Error("GENIUSPAY_API_KEY et GENIUSPAY_API_SECRET non configurés. Ajoute-les dans les variables d'environnement.");
  }
  return {
    "X-API-Key": apiKey,
    "X-API-Secret": apiSecret,
    "Content-Type": "application/json",
  };
}

/** Map Nutrika payment method to GeniusPay payment_method */
function mapMethod(method: string): string {
  const map: Record<string, string> = {
    mixx_yas: "wave",
    moov_money: "pawapay",
    wave: "wave",
    carte: "card",
  };
  return map[method] || "wave";
}

/** Initialize a GeniusPay payment. Returns a checkout_url for the client. */
export const initPayment = action({
  args: {
    montant: v.number(),
    methode: v.string(),
    promo_code: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");

    const profile = await ctx.runQuery(getProfileRef, { userId });
    if (!profile) throw new Error("Profil introuvable");

    // Check if already paid
    if (profile.paye) return { free: true, reference: "already_paid" };

    // Check promo code
    let discountPct = 0;
    let promoCodeDoc: any = null;
    if (args.promo_code) {
      promoCodeDoc = await ctx.runQuery(lookupPromoCodeRef, { code: args.promo_code.toUpperCase() });
      if (promoCodeDoc && promoCodeDoc.actif && promoCodeDoc.uses < promoCodeDoc.max_uses) {
        discountPct = promoCodeDoc.remise_pct;
      }
    }

    const amount = Math.round(args.montant * (1 - discountPct / 100));

    // If 100% discount, mark as paid immediately
    if (amount <= 0) {
      await ctx.runMutation(markProfilePaidRef, { userId });
      await ctx.runMutation(recordPaymentRef, {
        userId,
        montant: 0,
        methode: "promo_100",
        reference: "PROMO-" + Date.now(),
        statut: "reussi",
        promo_code: args.promo_code,
        paidAt: Date.now(),
      });
      if (promoCodeDoc) {
        await ctx.runMutation(incrementPromoUsageRef, { codeId: promoCodeDoc._id });
      }
      return { free: true, reference: "promo_" + Date.now() };
    }

    // Create GeniusPay payment
    const res = await fetch(`${GENIUSPAY_BASE}/payments`, {
      method: "POST",
      headers: geniusPayHeaders(),
      body: JSON.stringify({
        amount,
        currency: "XOF",
        description: "Nutrika — Accès complet au plan personnalisé",
        customer: {
          name: profile.nom || "",
          email: args.email || profile.email || "",
          phone: args.phone || "",
        },
        metadata: {
          user_id: userId,
          methode: args.methode,
          promo_code: args.promo_code || "",
        },
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error("Erreur GeniusPay : " + err);
    }

    const data = await res.json();
    if (!data.success) {
      throw new Error("Erreur GeniusPay : " + (data.error?.message || "Échec de l'initialisation"));
    }

    return {
      free: false,
      reference: data.data.reference,
      checkout_url: data.data.checkout_url,
      payment_url: data.data.payment_url,
    };
  },
});

/** Verify a GeniusPay payment after the client returns. */
export const verifyPayment = action({
  args: { reference: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");

    const res = await fetch(`${GENIUSPAY_BASE}/payments/${args.reference}`, {
      headers: geniusPayHeaders(),
    });

    if (!res.ok) throw new Error("Impossible de vérifier le paiement");

    const data = await res.json();
    if (!data.success) throw new Error("Transaction introuvable");

    const tx = data.data;

    if (tx.status !== "completed") {
      throw new Error("Paiement non confirmé : " + (tx.status || "inconnu"));
    }

    // Record the payment
    await ctx.runMutation(recordPaymentRef, {
      userId,
      montant: tx.amount || PRIX_NUTRIKA,
      methode: tx.metadata?.methode || tx.payment_method || "inconnu",
      reference: args.reference,
      statut: "reussi",
      promo_code: tx.metadata?.promo_code || undefined,
      paidAt: Date.now(),
    });

    // Mark profile as paid
    await ctx.runMutation(markProfilePaidRef, { userId });

    return { success: true };
  },
});

/** Check if current user has paid. */
export const checkPaid = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return false;
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    return profile?.paye ?? false;
  },
});

/** Apply a promo code and return its discount percentage. */
export const applyPromoCode = mutation({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const codeDoc = await ctx.db
      .query("promo_codes")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .unique();
    if (!codeDoc) throw new Error("Code promo introuvable");
    if (!codeDoc.actif) throw new Error("Ce code promo n'est plus actif");
    if (codeDoc.uses >= codeDoc.max_uses) throw new Error("Ce code promo a déjà été utilisé le nombre maximum de fois");
    return { remise_pct: codeDoc.remise_pct, code: codeDoc.code };
  },
});

/** Admin: list all promo codes. */
export const listPromoCodes = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const profile = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", userId)).unique();
    if (!profile || profile.role !== "admin") return [];
    return ctx.db.query("promo_codes").order("desc").take(50);
  },
});

/** Admin: create a promo code. */
export const createPromoCode = mutation({
  args: {
    code: v.string(),
    remise_pct: v.number(),
    max_uses: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", userId)).unique();
    if (!profile || profile.role !== "admin") throw new Error("Accès réservé aux administrateurs");

    const existing = await ctx.db.query("promo_codes").withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase())).unique();
    if (existing) throw new Error("Ce code existe déjà");

    return ctx.db.insert("promo_codes", {
      code: args.code.toUpperCase(),
      remise_pct: Math.min(Math.max(args.remise_pct, 1), 100),
      max_uses: Math.max(args.max_uses, 1),
      uses: 0,
      actif: true,
      created_at: Date.now(),
    });
  },
});

/** Admin: toggle promo code active status. */
export const togglePromoCode = mutation({
  args: { codeId: v.id("promo_codes"), actif: v.boolean() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", userId)).unique();
    if (!profile || profile.role !== "admin") throw new Error("Accès réservé aux administrateurs");
    await ctx.db.patch(args.codeId, { actif: args.actif });
  },
});

/** Admin: revenue stats. */
export const revenueStats = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const profile = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", userId)).unique();
    if (!profile || profile.role !== "admin") return null;

    const allPayments = await ctx.db.query("payments").collect();
    const successfulPayments = allPayments.filter((p) => p.statut === "reussi");

    const totalRevenue = successfulPayments.reduce((s, p) => s + p.montant, 0);
    const totalTransactions = successfulPayments.length;

    const now = Date.now();
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    const recentPayments = successfulPayments.filter((p) => p.paidAt >= monthAgo);
    const mrr = recentPayments.reduce((s, p) => s + p.montant, 0);
    const arr = mrr * 12;

    const weeks: string[] = [];
    const d = new Date();
    for (let i = 13; i >= 0; i--) {
      const copy = new Date(d);
      copy.setDate(copy.getDate() - i * 7);
      const monday = new Date(copy);
      monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      weeks.push(monday.toISOString().slice(0, 10));
    }

    const revenueByWeek = weeks.map((w) => {
      return successfulPayments
        .filter((p) => {
          const pd = new Date(p.paidAt);
          const monday = new Date(pd);
          monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
          return monday.toISOString().slice(0, 10) === w;
        })
        .reduce((s, p) => s + p.montant, 0);
    });

    return {
      totalRevenue,
      totalTransactions,
      mrr,
      arr,
      revenueByWeek,
      weeks,
    };
  },
});
