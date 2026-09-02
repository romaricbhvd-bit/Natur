import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Resend from "@auth/core/providers/resend";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      // Store the user's display name at sign-up.
      profile(params) {
        return {
          email: params.email as string,
          name: (params.name as string | undefined) ?? "",
        };
      },
      // Password reset emails are sent through Resend.
      reset: Resend({
        apiKey: process.env.RESEND_API_KEY!,
        from: process.env.RESEND_FROM ?? "Nutrika <onboarding@resend.dev>",
      }),
    }),
  ],
});
