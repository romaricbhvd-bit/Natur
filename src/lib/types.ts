import type { Doc, Id } from "../convex/_generated/dataModel";
import type { DayPlan } from "../convex/shared";

export type Profile = Doc<"profiles"> & {
  streak_jours: number;
  semaines_suivies: number;
};

export type CurrentMenu = {
  _id: Id<"menus">;
  weekStart: string;
  generatedAt: number;
  source: "ia" | "fallback";
  days: DayPlan[];
};

export type Mensuration = { date: string; poids: number; activite?: string };

export type OnboardingAnswers = {
  objectif: "perte" | "prise" | "maintien";
  type_profil: "manque_temps" | "sportif_encadre";
  sport_objectif?: "prise_masse" | "perte_gras" | "maintien";
  jours_entrainement?: string[];
  aliments_aimes: string[];
  aliments_evites: string[];
  regime: string;
  budget: number;
  conservation: string;
  temps_cuisine: string;
  poids?: number;
  taille?: number;
  tour_taille?: number;
  ville?: string;
};

export type Screen =
  | "landing"
  | "login"
  | "forgot"
  | "reset"
  | "onboarding"
  | "analyse"
  | "inscription"
  | "paiement"
  | "dashboard"
  | "menu"
  | "recette"
  | "suivi"
  | "profil"
  | "abonnement"
  | "admin"
  | "courses"
  | "batch_cooking";
