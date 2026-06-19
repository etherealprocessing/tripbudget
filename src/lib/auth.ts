import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { integrations } from "./providers/env";
import { upsertUser, getUserByEmail } from "./data/users";

const providers: NextAuthOptions["providers"] = [];
if (integrations.googleAuth) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user }) {
      if (user?.email) {
        await upsertUser({
          email: user.email,
          name: user.name,
          avatar_url: user.image,
        });
      }
      return true;
    },
    async jwt({ token, user }) {
      // On sign-in, hydrate the token from our DB record.
      if (user?.email) {
        const dbUser = await getUserByEmail(user.email);
        token.uid = dbUser?.id;
        token.subscriptionTier = dbUser?.subscription_tier ?? "free";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid;
        session.user.subscriptionTier = token.subscriptionTier ?? "free";
      }
      return session;
    },
  },
};

export function getServerAuthSession() {
  return getServerSession(authOptions);
}

/** Convenience: the current signed-in user (or undefined). */
export async function getCurrentUser() {
  const session = await getServerAuthSession();
  return session?.user;
}

/** True when the current user is on the Pro tier. */
export async function isProUser(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.subscriptionTier === "pro";
}
