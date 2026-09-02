import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { auth } from "./auth";
import { internal } from "./_generated/api";

const http = httpRouter();

auth.addHttpRoutes(http);

/** GeniusPay webhook: called when a payment status changes. */
http.route({
  path: "/geniuspay-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();

      // GeniusPay sends { event: "payment.completed", data: { reference, status, ... } }
      if (body.event !== "payment.completed") {
        return new Response(JSON.stringify({ ok: true, skipped: true }), { status: 200 });
      }

      const tx = body.data;
      if (!tx || !tx.reference) {
        return new Response(JSON.stringify({ ok: false, error: "Missing reference" }), { status: 400 });
      }

      // Check if this payment was already recorded
      const existing = await ctx.runQuery(
        internal.internal.getPaymentByReference,
        { reference: tx.reference },
      );
      if (existing) {
        return new Response(JSON.stringify({ ok: true, already_recorded: true }), { status: 200 });
      }

      // Find the profile/user by metadata
      const userId = tx.metadata?.user_id;
      if (!userId) {
        return new Response(JSON.stringify({ ok: false, error: "Missing user_id in metadata" }), { status: 400 });
      }

      // Record the payment
      await ctx.runMutation(internal.internal.recordPayment, {
        userId: userId as any,
        montant: tx.amount || 10000,
        methode: tx.metadata?.methode || tx.payment_method || "inconnu",
        reference: tx.reference,
        statut: "reussi",
        promo_code: tx.metadata?.promo_code || undefined,
        paidAt: Date.now(),
      });

      // Mark profile as paid
      await ctx.runMutation(internal.internal.markProfilePaid, {
        userId: userId as any,
      });

      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    } catch (err: any) {
      console.error("GeniusPay webhook error:", err);
      return new Response(
        JSON.stringify({ ok: false, error: err.message || "Internal error" }),
        { status: 500 },
      );
    }
  }),
});

export default http;
