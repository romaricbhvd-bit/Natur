import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { computeTargets, dayPlanValidator, weekStartISO } from "./shared";

export const getProfile = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

export const getCurrentMenu = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const weekStart = weekStartISO();
    return ctx.db
      .query("menus")
      .withIndex("by_userId_weekStart", (q) => q.eq("userId", args.userId).eq("weekStart", weekStart))
      .unique();
  },
});

export const insertMenu = internalMutation({
  args: {
    userId: v.id("users"),
    weekStart: v.string(),
    days: v.array(dayPlanValidator),
    source: v.union(v.literal("ia"), v.literal("fallback")),
    generatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("menus", args);
  },
});

export const allProfiles = internalQuery({
  args: {},
  handler: async (ctx) => {
    return ctx.db.query("profiles").collect();
  },
});

export const lookupAuthAccount = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const acct = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) =>
        q.eq("provider", "password").eq("providerAccountId", args.email.toLowerCase()),
      )
      .unique();
    return acct ? { userId: acct.userId } : null;
  },
});

/** Bootstrap helper: create or promote a profile to admin (used by the one-off admin setup). */
export const upsertAdminProfile = internalMutation({
  args: { userId: v.id("users"), email: v.string(), nom: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { role: "admin", statut: "actif", email: args.email });
      return existing._id;
    }
    const targets = computeTargets("maintien");
    return ctx.db.insert("profiles", {
      userId: args.userId,
      nom: args.nom,
      email: args.email,
      role: "admin",
      statut: "actif",
      objectif: "maintien",
      type_profil: "manque_temps",
      aliments_aimes: [],
      aliments_evites: [],
      regime: "Omnivore",
      budget: 8000,
      conservation: "Réfrigérateur",
      temps_cuisine: "30min",
      calories_cible: targets.calories_cible,
      macros_cible: targets.macros_cible,
      paye: true, // Admin is always paid
    });
  },
});

/** Test/bootstrap helper: delete a user's menus and their meal progress (cleanup only). */
export const deleteUserWeekData = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const menus = await ctx.db
      .query("menus")
      .withIndex("by_userId_weekStart", (q) => q.eq("userId", args.userId))
      .collect();
    let deletedMenus = 0;
    for (const menu of menus) {
      const progress = await ctx.db
        .query("mealProgress")
        .withIndex("by_menuId", (q) => q.eq("menuId", menu._id))
        .collect();
      for (const p of progress) await ctx.db.delete(p._id);
      await ctx.db.delete(menu._id);
      deletedMenus++;
    }
    return { deletedMenus };
  },
});

/** TEMP verification helper: insert a regular (non-admin) test profile. */
export const insertTestProfile = internalMutation({
  args: { userId: v.id("users"), email: v.string(), nom: v.string() },
  handler: async (ctx, args) => {
    const targets = computeTargets("perte");
    return ctx.db.insert("profiles", {
      userId: args.userId,
      nom: args.nom,
      email: args.email,
      role: "utilisateur",
      statut: "actif",
      objectif: "perte",
      type_profil: "manque_temps",
      aliments_aimes: [],
      aliments_evites: [],
      regime: "Omnivore",
      budget: 8000,
      conservation: "Réfrigérateur",
      temps_cuisine: "30min",
      calories_cible: targets.calories_cible,
      macros_cible: targets.macros_cible,
      paye: true,
    });
  },
});

/** TEMP verification helper: delete a user's auth rows (users/authAccounts/authSessions). */
export const deleteAuthUser = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const accts = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) => q.eq("userId", args.userId))
      .collect();
    for (const a of accts) await ctx.db.delete(a._id);
    const sessions = await ctx.db
      .query("authSessions")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const s of sessions) await ctx.db.delete(s._id);
    await ctx.db.delete(args.userId);
    return true;
  },
});

/** TEMP verification helper: delete specific test rows (profile/menu/notification). */
export const deleteTestData = internalMutation({
  args: {
    profileId: v.optional(v.id("profiles")),
    menuId: v.optional(v.id("menus")),
    notifId: v.optional(v.id("notifications")),
  },
  handler: async (ctx, args) => {
    if (args.profileId) await ctx.db.delete(args.profileId);
    if (args.menuId) await ctx.db.delete(args.menuId);
    if (args.notifId) await ctx.db.delete(args.notifId);
    return true;
  },
});

export const getPaymentByReference = internalQuery({
  args: { reference: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("payments")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .unique();
  },
});

export const markProfilePaid = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
    if (profile) {
      await ctx.db.patch(profile._id, { paye: true, paye_le: Date.now() });
    }
  },
});

export const recordPayment = internalMutation({
  args: {
    userId: v.id("users"),
    montant: v.number(),
    methode: v.string(),
    reference: v.string(),
    statut: v.union(v.literal("en_attente"), v.literal("reussi"), v.literal("echoue")),
    promo_code: v.optional(v.string()),
    paidAt: v.number(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("payments", args);
  },
});

export const lookupPromoCode = internalQuery({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("promo_codes")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
  },
});

export const incrementPromoUsage = internalMutation({
  args: { codeId: v.id("promo_codes") },
  handler: async (ctx, args) => {
    const code = await ctx.db.get(args.codeId);
    if (code) {
      await ctx.db.patch(args.codeId, { uses: code.uses + 1 });
    }
  },
});

export const insertNotification = internalMutation({
  args: {
    titre: v.string(),
    message: v.string(),
    categorie: v.union(
      v.literal("tous"),
      v.literal("nouveaux"),
      v.literal("actifs"),
      v.literal("inactifs"),
    ),
    envoyes: v.number(),
    sentAt: v.number(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("notifications", args);
  },
});
