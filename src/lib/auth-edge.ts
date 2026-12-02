import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

// Middleware runs on Edge and cannot import Prisma, so it only decodes the JWT.
// Token shape must stay in sync with lib/auth.ts.
export const { auth: edgeAuth } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [Credentials({ credentials: {} })],
  callbacks: {
    async session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      return session;
    },
  },
});
