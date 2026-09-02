import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";
import { dayPlanValidator } from "./shared";

export default defineSchema({
  ...authTables,

  // Nutrika profile: one per authenticated user.
  profiles: defineTable({
    userId: v.id("users"),
    nom: v.string(),
    email: v.string(),
    role: v.union(v.literal("utilisateur"), v.literal("admin")),
    statut: v.union(v.literal("actif"), v.literal("desactive")),
    // --- Onboarding fields ---
    objectif: v.union(v.literal("perte"), v.literal("prise"), v.literal("maintien")),
    type_profil: v.optional(v.union(v.literal("manque_temps"), v.literal("sportif_encadre"))),
    // Sport-specific fields (only if type_profil === "sportif_encadre")
    sport_objectif: v.optional(v.union(
      v.literal("prise_masse"),
      v.literal("perte_gras"),
      v.literal("maintien"),
    )),
    jours_entrainement: v.optional(v.array(v.string())), // ["lundi","mercredi","vendredi"]
    // --- Preferences ---
    aliments_aimes: v.array(v.string()),
    aliments_evites: v.array(v.string()),
    regime: v.string(),
    budget: v.number(),
    conservation: v.string(),
    temps_cuisine: v.string(),
    // --- Measurements ---
    poids_initial: v.optional(v.number()),
    taille: v.optional(v.number()),
    tour_taille: v.optional(v.number()),
    poids_actuel: v.optional(v.number()),
    poids_objectif: v.optional(v.number()),
    calories_cible: v.number(),
    macros_cible: v.object({
      glucides_g: v.number(),
      proteines_g: v.number(),
      lipides_g: v.number(),
    }),
    ville: v.optional(v.string()),
    // --- Payment ---
    paye: v.optional(v.boolean()), // true once 10,000 FCFA has been paid
    paye_le: v.optional(v.number()), // timestamp of first payment
  }).index("by_userId", ["userId"]),

  // One document per (user, week): the 7-day personalized menu.
  menus: defineTable({
    userId: v.id("users"),
    weekStart: v.string(),
    days: v.array(dayPlanValidator),
    source: v.union(v.literal("ia"), v.literal("fallback")),
    generatedAt: v.number(),
  })
    .index("by_userId_weekStart", ["userId", "weekStart"])
    .index("by_userId", ["userId"]),

  // A document exists when a meal has been marked as "prepared".
  mealProgress: defineTable({
    userId: v.id("users"),
    menuId: v.id("menus"),
    mealId: v.string(),
    jour: v.string(),
  })
    .index("by_userId_menuId", ["userId", "menuId"])
    .index("by_userId_menuId_mealId", ["userId", "menuId", "mealId"])
    .index("by_menuId", ["menuId"])
    .index("by_userId", ["userId"]),

  // Weight tracking history (for the progress chart).
  mensurations: defineTable({
    userId: v.id("users"),
    date: v.string(),
    poids: v.number(),
    activite: v.optional(v.string()),
  }).index("by_userId_date", ["userId", "date"]),

  // Admin notification sends, with the real recipient count.
  notifications: defineTable({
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
  }),

  // --- PAYMENT TABLE ---
  payments: defineTable({
    userId: v.id("users"),
    montant: v.number(), // in FCFA (10000)
    methode: v.string(), // "mixx_yas", "moov_money", "wave", "carte"
    reference: v.string(), // GeniusPay reference
    statut: v.union(v.literal("en_attente"), v.literal("reussi"), v.literal("echoue")),
    promo_code: v.optional(v.string()),
    paidAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_reference", ["reference"]),

  // --- PROMO CODES ---
  promo_codes: defineTable({
    code: v.string(),
    remise_pct: v.number(), // e.g. 100 = 100% free
    max_uses: v.number(),
    uses: v.number(),
    actif: v.boolean(),
    created_at: v.number(),
  }).index("by_code", ["code"]),

  // --- SHOPPING LIST (liste de courses auto-générée) ---
  liste_courses: defineTable({
    userId: v.id("users"),
    weekStart: v.string(),
    items: v.array(v.object({
      nom: v.string(),
      quantite: v.string(),
      categorie: v.string(), // "légumes", "viandes", "épices", etc.
    })),
    dateGeneree: v.number(),
  }).index("by_userId_weekStart", ["userId", "weekStart"]),
});
