import type { NextAuthConfig } from "next-auth";

// Edge-safe config (no database imports). Used by middleware and spread into
// the full Node config in lib/auth.ts.
export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized: ({ auth, request: { nextUrl } }) => {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      if (isOnDashboard) return isLoggedIn;
      return true;
    },
    jwt: ({ token, user }) => {
      if (user) token.role = (user as { role?: string }).role;
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) (session.user as { role?: string }).role = token.role as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
