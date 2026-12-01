// Salinan khusus Edge middleware: hanya dekode token JWT, tanpa adapter Prisma.
// Logika pembentukan token harus sejalan dengan src/lib/auth.ts (Node).
import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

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
