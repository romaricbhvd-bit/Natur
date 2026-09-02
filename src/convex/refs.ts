// Central, type-safe references to the app's internal functions.
//
// Convex rewrites direct imports of Convex functions from other modules
// (`import { x } from "./internal"`) into warning wrappers at build time, so
// passing them to `ctx.runQuery`/`ctx.runMutation` throws "not a
// functionReference". The generated `internal` namespace exports the real
// references, but referencing it from a module that also defines Convex
// functions triggers a TypeScript circularity error (TS7022). This module
// exports only plain, explicitly-typed constants, so both problems are
// avoided: the bundler passes the values through and TS has concrete types.
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import type { FunctionReference } from "convex/server";
import type { DayPlan } from "./shared";

export const getProfileRef: FunctionReference<
  "query",
  "internal",
  { userId: Id<"users"> },
  Doc<"profiles"> | null
> = internal.internal.getProfile;

export const getCurrentMenuRef: FunctionReference<
  "query",
  "internal",
  { userId: Id<"users"> },
  Doc<"menus"> | null
> = internal.internal.getCurrentMenu;

export const insertMenuRef: FunctionReference<
  "mutation",
  "internal",
  {
    userId: Id<"users">;
    weekStart: string;
    days: DayPlan[];
    source: "ia" | "fallback";
    generatedAt: number;
  },
  Id<"menus">
> = internal.internal.insertMenu;

export const allProfilesRef: FunctionReference<
  "query",
  "internal",
  {},
  Doc<"profiles">[]
> = internal.internal.allProfiles;

export const insertNotificationRef: FunctionReference<
  "mutation",
  "internal",
  {
    titre: string;
    message: string;
    categorie: "tous" | "nouveaux" | "actifs" | "inactifs";
    envoyes: number;
    sentAt: number;
  },
  Id<"notifications">
> = internal.internal.insertNotification;

export const lookupAuthAccountRef: FunctionReference<
  "query",
  "internal",
  { email: string },
  { userId: Id<"users"> } | null
> = internal.internal.lookupAuthAccount;

export const deleteUserWeekDataRef: FunctionReference<
  "mutation",
  "internal",
  { userId: Id<"users"> },
  { deletedMenus: number }
> = internal.internal.deleteUserWeekData;

// ---- TEMP verification helpers ----
export const upsertAdminProfileRef: FunctionReference<
  "mutation",
  "internal",
  { userId: Id<"users">; email: string; nom: string },
  Id<"profiles">
> = internal.internal.upsertAdminProfile;

export const deleteTestDataRef: FunctionReference<
  "mutation",
  "internal",
  {
    profileId?: Id<"profiles">;
    menuId?: Id<"menus">;
    notifId?: Id<"notifications">;
  },
  boolean
> = internal.internal.deleteTestData;

export const insertTestProfileRef: FunctionReference<
  "mutation",
  "internal",
  { userId: Id<"users">; email: string; nom: string },
  Id<"profiles">
> = internal.internal.insertTestProfile;

export const deleteAuthUserRef: FunctionReference<
  "mutation",
  "internal",
  { userId: Id<"users"> },
  boolean
> = internal.internal.deleteAuthUser;

export const getPaymentByReferenceRef: FunctionReference<
  "query",
  "internal",
  { reference: string },
  Doc<"payments"> | null
> = internal.internal.getPaymentByReference;

export const markProfilePaidRef: FunctionReference<
  "mutation",
  "internal",
  { userId: Id<"users"> },
  null
> = internal.internal.markProfilePaid;

export const recordPaymentRef: FunctionReference<
  "mutation",
  "internal",
  {
    userId: Id<"users">;
    montant: number;
    methode: string;
    reference: string;
    statut: "en_attente" | "reussi" | "echoue";
    promo_code?: string;
    paidAt: number;
  },
  Id<"payments">
> = internal.internal.recordPayment;

export const lookupPromoCodeRef: FunctionReference<
  "query",
  "internal",
  { code: string },
  Doc<"promo_codes"> | null
> = internal.internal.lookupPromoCode;

export const incrementPromoUsageRef: FunctionReference<
  "mutation",
  "internal",
  { codeId: Id<"promo_codes"> },
  null
> = internal.internal.incrementPromoUsage;
