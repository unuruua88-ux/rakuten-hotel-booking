import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

// Google нэвтрэлт. AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET-ийг орчны хувьсагчаас өөрөө уншина
export const { handlers, auth } = NextAuth({
  providers: [Google],
  trustHost: true,
});

// Нэвтрэлтийн түлхүүрүүд тохируулагдсан эсэх
export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
}

// Нэвтэрсэн хэрэглэгч (нэвтрээгүй бол undefined)
export async function currentUser() {
  if (!isAuthConfigured()) return undefined;
  return (await auth())?.user;
}
