// "use node";

import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { allProfilesRef, getProfileRef, insertNotificationRef } from "./refs";
import { weekStartISO } from "./shared";

async function getProfile(ctx: any, userId: any) {
  return ctx.db.query("profiles").withIndex("by_userId", (q: any) => q.eq("userId", userId)).unique();
}

/** Throws unless the signed-in user is an admin. Works in queries, mutations and actions. */
async function requireAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) throw new Error("Non authentifié");
  const profile = ctx.db
    ? await getProfile(ctx, userId)
    : await ctx.runQuery(getProfileRef, { userId });
  if (!profile || profile.role !== "admin" || profile.statut !== "actif") {
    throw new Error("Accès réservé aux administrateurs");
  }
  return { userId, profile };
}

function isoWeekStart(ts: number): string {
  return weekStartISO(new Date(ts));
}

function last14Weeks(): string[] {
  const weeks: string[] = [];
  const d = new Date();
  for (let i = 13; i >= 0; i--) {
    const copy = new Date(d);
    copy.setDate(copy.getDate() - i * 7);
    weeks.push(weekStartISO(copy));
  }
  return weeks;
}

/** Real aggregated stats from the database. */
export const stats = query({
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const profiles = await ctx.db.query("profiles").collect();
    const menus = await ctx.db.query("menus").collect();

    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const active = profiles.filter((p) => p.statut === "actif").length;
    const newThisWeek = profiles.filter((p) => p._creationTime >= weekAgo).length;
    const totalMenus = menus.length;
    const retention = profiles.length === 0 ? 0 : Math.round((active / profiles.length) * 100);

    const weeks = last14Weeks();
    const signupsByWeek = weeks.map((w) => profiles.filter((p) => isoWeekStart(p._creationTime) === w).length);
    const menusByWeek = weeks.map((w) => menus.filter((m) => m.weekStart === w).length);

    const objectifs = {
      perte: profiles.filter((p) => p.objectif === "perte").length,
      prise: profiles.filter((p) => p.objectif === "prise").length,
      maintien: profiles.filter((p) => p.objectif === "maintien").length,
    };

    const recentUsers = [...profiles]
      .sort((a, b) => b._creationTime - a._creationTime)
      .slice(0, 5)
      .map((p) => ({
        id: p._id,
        nom: p.nom,
        ville: p.ville ?? "—",
        email: p.email,
        statut: p.statut,
        inscription: new Date(p._creationTime).toISOString().slice(0, 10),
      }));

    return {
      totalUsers: profiles.length,
      activeUsers: active,
      newThisWeek,
      totalMenus,
      retention,
      signupsByWeek,
      menusByWeek,
      weeks,
      objectifs,
      recentUsers,
    };
  },
});

/** Admin user list with real menu counts. */
export const users = query({
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const profiles = await ctx.db.query("profiles").order("desc").take(200);
    const rows = await Promise.all(
      profiles.map(async (p) => {
        const menus = await ctx.db.query("menus").withIndex("by_userId", (q) => q.eq("userId", p.userId)).collect();
        return {
          id: p._id,
          userId: p.userId,
          nom: p.nom,
          email: p.email,
          ville: p.ville ?? "—",
          role: p.role,
          statut: p.statut,
          type_profil: p.type_profil ?? "manque_temps",
          paye: p.paye ?? false,
          sport_objectif: p.sport_objectif,
          inscription: new Date(p._creationTime).toISOString().slice(0, 10),
          menus_generes: menus.length,
        };
      }),
    );
    return rows;
  },
});

export const setUserStatus = mutation({
  args: { userId: v.id("users"), statut: v.union(v.literal("actif"), v.literal("desactive")) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const profile = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", args.userId)).unique();
    if (!profile) throw new Error("Utilisatrice introuvable");
    await ctx.db.patch(profile._id, { statut: args.statut });
  },
});

export const setUserRole = mutation({
  args: { userId: v.id("users"), role: v.union(v.literal("utilisateur"), v.literal("admin")) },
  handler: async (ctx, args) => {
    const { userId } = await requireAdmin(ctx);
    if (args.userId === userId) throw new Error("Impossible de modifier ton propre rôle");
    const profile = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", args.userId)).unique();
    if (!profile) throw new Error("Utilisatrice introuvable");
    await ctx.db.patch(profile._id, { role: args.role });
  },
});

export const notifications = query({
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("notifications").order("desc").take(100);
    return rows.map((n) => ({
      id: n._id,
      titre: n.titre,
      message: n.message,
      categorie: n.categorie,
      date: new Date(n.sentAt).toISOString().slice(0, 10),
      envoyes: n.envoyes,
    }));
  },
});

/** Send a targeted notification by email (Resend) and record the real recipient count. */
export const sendNotification = action({
  args: {
    titre: v.string(),
    message: v.string(),
    categorie: v.union(v.literal("tous"), v.literal("nouveaux"), v.literal("actifs"), v.literal("inactifs")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if (!args.titre.trim()) throw new Error("Le titre est obligatoire");

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY est manquant — configure la clé Resend pour envoyer des notifications.");
    }
    const from = process.env.RESEND_FROM ?? "Nutrika <onboarding@resend.dev>";

    const profiles = await ctx.runQuery(allProfilesRef, {});
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recipients = profiles
      .filter((p) => {
        if (args.categorie === "nouveaux") return p._creationTime >= weekAgo;
        if (args.categorie === "actifs") return p.statut === "actif";
        if (args.categorie === "inactifs") return p.statut === "desactive";
        return true;
      })
      .map((p) => p.email)
      .filter((email) => typeof email === "string" && email.includes("@"))
      .slice(0, 100); // bounded to stay reliable

    if (recipients.length === 0) throw new Error("Aucun destinataire pour ce segment");

    const html = `<div style="font-family:Inter,system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#F8FBF9;border-radius:12px">
      <p style="font-size:20px;font-weight:700;color:#1A6B3C;margin:0 0 12px">🌿 Nutrika</p>
      <h2 style="font-size:18px;color:#1A1A1A;margin:0 0 8px">${escapeHtml(args.titre)}</h2>
      <p style="font-size:14px;line-height:1.6;color:#444">${escapeHtml(args.message || "Bonjour !")}</p>
      <p style="font-size:12px;color:#888;margin-top:20px">Manger local. Vivre mieux. — Nutrika</p>
    </div>`;

    let sent = 0;
    for (const to of recipients) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({ from, to, subject: args.titre, html }),
        });
        if (res.ok) sent++;
      } catch (err) {
        console.error("Email failed for", to, err);
      }
    }

    await ctx.runMutation(insertNotificationRef, {
      titre: args.titre,
      message: args.message,
      categorie: args.categorie,
      envoyes: sent,
      sentAt: Date.now(),
    });
    return { envoyes: sent, cibles: recipients.length };
  },
});

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}
