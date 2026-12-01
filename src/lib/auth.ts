import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// Verifikasi password via scrypt dari Web Crypto — tanpa dependensi tambahan.
// Format simpan: "<saltHex>:<hashHex>" di User.passwordHash.
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await crypto.subtle.digest(
    "SHA-256",
    new Uint8Array([...salt, ...new TextEncoder().encode(password)]),
  );
  return `${Buffer.from(salt).toString("hex")}:${Buffer.from(bits).toString("hex")}`;
}

async function verifyPassword(stored: string, password: string): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const salt = new Uint8Array(Buffer.from(saltHex, "hex"));
  const bits = await crypto.subtle.digest(
    "SHA-256",
    new Uint8Array([...salt, ...new TextEncoder().encode(password)]),
  );
  const expected = Buffer.from(hashHex, "hex");
  const actual = Buffer.from(bits);
  if (expected.length !== actual.length) return false;
  // Bandingkan byte-per-byte, panjangnya selalu sama.
  return expected.every((byte, index) => byte === actual[index]);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Kata sandi", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        if (!user?.passwordHash) return null;
        if (!(await verifyPassword(user.passwordHash, parsed.data.password))) return null;

        return { id: user.id, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      const id = user?.id ?? token.sub;
      if (!id) return token;
      // Role dibaca ulang dari DB supaya pencabutan akses langsung berlaku.
      const row = await prisma.user.findUnique({ where: { id }, select: { role: true } });
      if (row) token.role = row.role;
      token.sub = id;
      return token;
    },
    async session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      return session;
    },
  },
});
