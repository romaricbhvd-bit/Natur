import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const mensurations = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const rows = await ctx.db
      .query("mensurations")
      .withIndex("by_userId_date", (q) => q.eq("userId", userId))
      .order("asc")
      .collect();
    return rows.map((m) => ({ date: m.date, poids: m.poids, activite: m.activite }));
  },
});

export const addMensuration = mutation({
  args: {
    poids: v.number(),
    date: v.optional(v.string()),
    activite: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Non authentifié");
    if (!(args.poids > 0 && args.poids < 400)) throw new Error("Poids invalide");
    const date = args.date ?? new Date().toISOString().slice(0, 10);
    const activite = args.activite && args.activite.trim() ? args.activite.trim() : undefined;
    const id = await ctx.db.insert("mensurations", { userId, date, poids: args.poids, activite });
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile) {
      await ctx.db.patch(profile._id, {
        poids_actuel: args.poids,
        poids_initial: profile.poids_initial ?? args.poids,
      });
    }
    return id;
  },
});
