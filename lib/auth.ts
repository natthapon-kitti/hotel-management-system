import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { authConfig } from "@/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (creds) => {
        const email = creds?.email as string | undefined;
        const password = creds?.password as string | undefined;
        if (!email || !password) return null;
        const staff = await db.staff.findUnique({ where: { email } });
        if (!staff) return null;
        const ok = await bcrypt.compare(password, staff.passwordHash);
        if (!ok) return null;
        return { id: staff.id, email: staff.email, name: staff.name, role: staff.role };
      },
    }),
  ],
});
