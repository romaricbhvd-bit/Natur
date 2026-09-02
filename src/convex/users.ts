import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import {
  computeTargets,
  defaultPoidsObjectif,
  isoDate,
  type Objectif,
} from "./shared";

const ONBOARDING_ARGS = {
  nom: v.string(),
  objectif: v.union(v.literal("perte"), v.literal("prise"), v.literal("maintien")),
  type_profil: v.union(v.literal("manque_temps"), v.literal("sportif_encadre")),
  sport_objectif: v.optional(v.union(v.literal("prise_masse"), v.literal("perte_gras"), v.literal("maintien"))),
  jours_entrainement: v.optional(v.array(v.string())),
  aliments_aimes: v.array(v.string()),
  aliments_evites: v.array(v.string()),
  regime: v.string(),
  budget: v.number(),
  conservation: v.string(),
  temps_cuisine: v.string(),
  poids: v.optional(v.number()),
  taille: v.optional(v.number()),
  tour_taille: v.optional(v.number()),
  ville: v.optional(v.string()),
};

/** Number of consecutive days (ending today or yesterday) with ≥1 prepared meal. */
function computeStreak(progress: { _creationTime: number }[]): number {
  if (progress.length === 0) return 0;
  const days = new Set(progress.map((p) => isoDate(new Date(p._creationTime))));
  const today = isoDate(new Date());
  const yesterday = isoDate(new Date(Date.now() - 86400000));
  let cursor = days.has(today) ? today : days.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;
  let streak = 0;
  const d = new Date(cursor + "T00:00:00Z");
  while (days.has(isoDate(d))) {
    streak++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return streak;
}

async function getProfile(ctx: any, userId: any) {
  return ctx.db.query("profiles").withIndex("by_userId", (q: any) => q.eq("userId", userId)).unique();
}

/** Current user: profile joined with computed streak and weeks followed. */
export const me = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const profile = await getProfile(ctx, userId);
    if (!profile) return null;
    const progress = await ctx.db
      .query("mealProgress")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const menus = await ctx.db
      .query("menus")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    return {
      ...profile,
      streak_jours: computeStreak(progress),
      semaines_suivies: menus.length,
    };
  },
});

/** Save the onboarding answers after free account creation. */
export const saveProfile = mutation({
  args: ONBOARDING_ARGS,
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const user = await ctx.db.get(userId);
    const email = user?.email ?? args.nom.toLowerCase().replace(/\s+/g, ".") + "@nutrika.app";

    const existing = await getProfile(ctx, userId);
    const targets = computeTargets(args.objectif, args.type_profil, args.sport_objectif);
    const poidsObjectif = defaultPoidsObjectif(args.objectif, args.poids);
    const isFirstUser = (await ctx.db.query("profiles").collect()).length === 0;

    if (existing) {
      await ctx.db.patch(existing._id, {
        nom: args.nom,
        email,
        objectif: args.objectif,
        type_profil: args.type_profil,
        sport_objectif: args.sport_objectif,
        jours_entrainement: args.jours_entrainement,
        aliments_aimes: args.aliments_aimes,
        aliments_evites: args.aliments_evites,
        regime: args.regime,
        budget: args.budget,
        conservation: args.conservation,
        temps_cuisine: args.temps_cuisine,
        poids_initial: args.poids ?? existing.poids_initial,
        poids_actuel: args.poids ?? existing.poids_actuel,
        poids_objectif: poidsObjectif ?? existing.poids_objectif,
        taille: args.taille ?? existing.taille,
        tour_taille: args.tour_taille ?? existing.tour_taille,
        ville: args.ville ?? existing.ville,
        calories_cible: targets.calories_cible,
        macros_cible: targets.macros_cible,
      });
      return existing._id;
    }

    const id = await ctx.db.insert("profiles", {
      userId,
      nom: args.nom,
      email,
      role: isFirstUser ? "admin" : "utilisateur",
      statut: "actif",
      objectif: args.objectif,
      type_profil: args.type_profil,
      sport_objectif: args.sport_objectif,
      jours_entrainement: args.jours_entrainement,
      aliments_aimes: args.aliments_aimes,
      aliments_evites: args.aliments_evites,
      regime: args.regime,
      budget: args.budget,
      conservation: args.conservation,
      temps_cuisine: args.temps_cuisine,
      poids_initial: args.poids,
      poids_actuel: args.poids,
      poids_objectif: poidsObjectif,
      taille: args.taille,
      tour_taille: args.tour_taille,
      ville: args.ville,
      calories_cible: targets.calories_cible,
      macros_cible: targets.macros_cible,
      paye: false,
    });
    return id;
  },
});

/** Mark a user's profile as paid (called after successful payment verification). */
export const markPaid = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await getProfile(ctx, userId);
    if (!profile) throw new Error("Profil introuvable");
    await ctx.db.patch(profile._id, { paye: true, paye_le: Date.now() });
  },
});

export const updateObjectif = mutation({
  args: { objectif: v.union(v.literal("perte"), v.literal("prise"), v.literal("maintien")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await getProfile(ctx, userId);
    if (!profile) throw new Error("Profil introuvable");
    const targets = computeTargets(args.objectif, profile.type_profil, profile.sport_objectif);
    await ctx.db.patch(profile._id, {
      objectif: args.objectif,
      calories_cible: targets.calories_cible,
      macros_cible: targets.macros_cible,
      poids_objectif: defaultPoidsObjectif(args.objectif, profile.poids_actuel) ?? profile.poids_objectif,
    });
  },
});

export const updatePrefs = mutation({
  args: {
    aliments_aimes: v.array(v.string()),
    aliments_evites: v.array(v.string()),
    regime: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await getProfile(ctx, userId);
    if (!profile) throw new Error("Profil introuvable");
    await ctx.db.patch(profile._id, args);
  },
});

export const updateBudget = mutation({
  args: {
    budget: v.number(),
    conservation: v.string(),
    temps_cuisine: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await getProfile(ctx, userId);
    if (!profile) throw new Error("Profil introuvable");
    await ctx.db.patch(profile._id, args);
  },
});

export const updateName = mutation({
  args: { nom: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const profile = await getProfile(ctx, userId);
    if (!profile) throw new Error("Profil introuvable");
    if (!args.nom.trim()) throw new Error("Le nom ne peut pas être vide");
    await ctx.db.patch(profile._id, { nom: args.nom.trim() });
  },
});

export type { Objectif };
