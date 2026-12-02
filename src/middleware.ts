import { edgeAuth as auth } from "@/lib/auth-edge";
import { NextResponse, type NextRequest } from "next/server";

// Only routes that exist and need a session. Everything else stays public.
const PRIVATE = ["/admin", "/sepatuku"];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!PRIVATE.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.next();
  }

  const session = await auth();
  if (!session?.user?.id) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  // Admin role is rechecked on the server; this is only the first layer.
  if (pathname.startsWith("/admin") && session.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
