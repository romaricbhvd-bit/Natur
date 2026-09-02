// "use node";

import { action, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getCurrentMenuRef, getProfileRef, insertMenuRef } from "./refs";
import { fallbackWeek, normalizeDays, type DayPlan } from "./lib/menu";
import { computeTargets, OBJECTIF_LABEL, SPORT_OBJECTIF_LABEL, JOURS_LABEL, weekStartISO } from "./shared";

type DbCtx = QueryCtx | MutationCtx;

async function getProfile(ctx: DbCtx, userId: any) {
  return ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", userId)).unique();
}

async function getCurrentMenu(ctx: DbCtx, userId: any) {
  const weekStart = weekStartISO();
  return ctx.db
    .query("menus")
    .withIndex("by_userId_weekStart", (q) => q.eq("userId", userId).eq("weekStart", weekStart))
    .unique();
}

/** The user's menu for the current week, with real "prepared" state merged. */
export const current = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const menu = await getCurrentMenu(ctx, userId);
    if (!menu) return null;

    const progress = await ctx.db
      .query("mealProgress")
      .withIndex("by_menuId", (q) => q.eq("menuId", menu._id))
      .collect();
    const prepared = new Set(progress.map((p) => p.mealId));

    const days: DayPlan[] = menu.days.map((d) => ({
      ...d,
      meals: d.meals.map((m) => ({ ...m, prepared: prepared.has(m.id) })),
    }));

    return {
      _id: menu._id,
      weekStart: menu.weekStart,
      generatedAt: menu.generatedAt,
      source: menu.source,
      days,
    };
  },
});

/** Toggle "prepared" on a meal of the current week. */
export const toggleMeal = mutation({
  args: { mealId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    const menu = await getCurrentMenu(ctx, userId);
    if (!menu) throw new Error("Menu introuvable");

    const existing = await ctx.db
      .query("mealProgress")
      .withIndex("by_userId_menuId_mealId", (q) =>
        q.eq("userId", userId).eq("menuId", menu._id).eq("mealId", args.mealId),
      )
      .unique();
    if (existing) {
      await ctx.db.delete(existing._id);
      return false;
    }
    const meal = menu.days.flatMap((d) => d.meals).find((m) => m.id === args.mealId);
    if (!meal) throw new Error("Repas introuvable");
    await ctx.db.insert("mealProgress", {
      userId,
      menuId: menu._id,
      mealId: args.mealId,
      jour: meal.jour,
    });
    return true;
  },
});

/** Generate (or return the existing) menu for the current week.
 *  Uses the DeepSeek API when DEEPSEEK_API_KEY is set, otherwise falls back
 *  to the curated week from the prototype. */
export const generateMenu = action({
  args: { force: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");

    const profile = await ctx.runQuery(getProfileRef, { userId });
    if (!profile) throw new Error("Profil introuvable");

    const existing = await ctx.runQuery(getCurrentMenuRef, { userId });
    if (existing && !args.force) return { menuId: existing._id, source: existing.source };

    const apiKey = process.env.DEEPSEEK_API_KEY;
    let days: DayPlan[] | null = null;
    let source: "ia" | "fallback" = "fallback";

    if (apiKey) {
      try {
        days = await generateWithDeepSeek(apiKey, profile);
        source = "ia";
      } catch (err) {
        console.error("DeepSeek plan definition failed, using curated fallback:", err);
      }
    }
    if (!days) days = fallbackWeek(profile.aliments_evites ?? []);

    const menuId = await ctx.runMutation(insertMenuRef, {
      userId,
      weekStart: weekStartISO(),
      days,
      source,
      generatedAt: Date.now(),
    });
    return { menuId, source };
  },
});

async function generateWithDeepSeek(apiKey: string, profile: any): Promise<DayPlan[]> {
  const targets = computeTargets(profile.objectif, profile.type_profil, profile.sport_objectif);
  const isSportif = profile.type_profil === "sportif_encadre";
  const isManqueTemps = profile.type_profil === "manque_temps";

  let profileSection = `
Profil de l'utilisatrice :
- Ville / région : ${profile.ville || "non précisée"}
- Objectif : ${OBJECTIF_LABEL[profile.objectif]}
- Type de profil : ${isSportif ? "Sportif encadré (pratique un sport régulier avec coach ou séances de groupe)" : "Manque de temps (pas de sport encadré, besoins de repas rapides)"}
${isSportif ? `- Objectif sportif : ${SPORT_OBJECTIF_LABEL[profile.sport_objectif] || "maintien"}
- Jours d'entraînement : ${profile.jours_entrainement?.map((j: string) => JOURS_LABEL[j] || j).join(", ") || "non précisé"}` : ""}
- Régime : ${profile.regime}
- Aliments aimés : ${profile.aliments_aimes.join(", ") || "aucun précisé"}
- Aliments à éviter / allergies : ${profile.aliments_evites.join(", ") || "aucun"}
- Budget hebdomadaire : ${profile.budget} FCFA
- Conservation : ${profile.conservation}
- Temps de cuisine max : ${profile.temps_cuisine}
- Cible calorique journalière : ${targets.calories_cible} kcal (glucides ${targets.macros_cible.glucides_g}g, protéines ${targets.macros_cible.proteines_g}g, lipides ${targets.macros_cible.lipides_g}g)`;

  let instructionsSection = `
Contraintes :
- 3 repas par jour (petit_dejeuner, dejeuner, diner) + 1 jus local par jour.
- Utilise exclusivement des aliments locaux d'Afrique de l'Ouest : riz, attiéké, igname, fonio, mil, sorgho, gombo, poisson (frais ou fumé), poulet, haricots niébé, arachide, plantain, patate douce, légumes feuilles (épinards, gboma), tomate, oignon, piment, gingembre, citron, baobab, bissap, tamarin.
- Adapte les plats aux habitudes culinaires de la ville indiquée : propose des plats que l'utilisatrice connaît déjà, sous les dénominations locales de sa région.
- Respecte STRICTEMENT les aliments à éviter et les allergies (question de sécurité) : aucun aliment listé ne doit apparaître dans les repas, les condiments ni les jus.
- Respecte le régime (végétarien = aucun poisson/viande ; sans porc = aucun porc).
- Respecte le budget et le temps de cuisine (étapes simples).
- Adapte les portions et calories à l'objectif.`;

  if (isManqueTemps) {
    instructionsSection += `
- PROFIL MANQUE DE TEMPS : au lieu de recettes à cuisiner pour le déjeuner, propose des RECOMMANDATIONS de choix/éviter pour manger dehors (cantine, restaurant local, street food) — pas de recette à préparer, juste un guide de choix.
  Pour le déjeuner (dejeuner), le champ "nom" doit être le plat recommandé, mais les étapes doivent être des conseils "que choisir" et "quoi éviter" quand on mange dehors.
  Les bienfaits expliquent pourquoi c'est un bon choix.
- Dîner EXPRESS (15-20 min max) : ne propose que des recettes rapides avec peu d'ingrédients et peu d'étapes (3-4 max).
- Les "condiments" pour le déjeuner peuvent être des ingrédients à privilégier ou à éviter au lieu de quantités.`;
  }

  if (isSportif) {
    instructionsSection += `
- PROFIL SPORTIF ENCADRÉ : adapte les apports selon les jours d'entraînement vs jours de repos.
- Jours d'entraînement : plus de glucides et de protéines (repas plus copieux, ajout d'une collation pré/post-entraînement dans les bienfaits).
- Jours de repos : repas plus légers en calories, maintenance.
- Les bienfaits de chaque repas doivent mentionner le lien avec l'entraînement si applicable.
- Les condiments et étapes doivent être adaptés à un repas préparé pour un sportif (plus de protéines, timing nutritionnel).`;
  }

  const prompt = `Tu es Nutrika, nutritionniste spécialiste de la cuisine ouest-africaine. Définis un plan alimentaire hebdomadaire de 7 jours (lundi à dimanche) pour une femme de 20-45 ans.

${profileSection}

${instructionsSection}

IMPORTANT : utilise le mot "définir" et non "générer" quand tu décris ce que fait Nutrika.

Réponds UNIQUEMENT avec un objet JSON valide (sans markdown, sans texte autour) au format exact :
{"jours":[{"jour":"lundi","jus":{"nom":"..."},"repas":[{"type":"petit_dejeuner","nom":"...","temps_preparation":"15 min","condiments":[{"nom":"...","quantite":"..."}],"etapes":["..."],"bienfaits":[{"titre":"...","description":"..."}],"lien_objectif":"...","calories_approx":320,"macros":{"glucides_g":52,"proteines_g":8,"lipides_g":5}}]}]}
- 7 éléments dans "jours" (lundi à dimanche), 3 éléments dans chaque "repas" (dans l'ordre petit_dejeuner, dejeuner, diner).
- Chaque repas doit avoir 4-6 étapes, 3-6 condiments avec quantités, 1-2 bienfaits, calories_approx cohérentes et macros cohérentes.
- Le "lien_objectif" explique en une phrase pourquoi ce plat aide à l'objectif de l'utilisatrice.`;

  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Tu définis des plans alimentaires en JSON strictement conforme au format demandé." },
        { role: "user", content: prompt },
      ],
      max_tokens: 8000,
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    throw new Error(`DeepSeek API ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";
  const parsed = JSON.parse(content);
  return normalizeDays(parsed);
}
