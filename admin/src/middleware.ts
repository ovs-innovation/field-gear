import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  hasEdgeAdminSecret,
  verifyAdminTokenEdge,
} from "@/lib/jwt-edge";

async function verifyViaBackend(token: string): Promise<boolean> {
  const backendBase =
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";
  try {
    const res = await fetch(`${backendBase}/api/admin/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Cookie: `${ADMIN_COOKIE_NAME}=${token}`,
      },
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicPage =
    pathname === "/login" ||
    pathname === "/reset-password" ||
    pathname === "/icon.svg" ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api");

  if (!isPublicPage) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const authorized = hasEdgeAdminSecret()
      ? Boolean(await verifyAdminTokenEdge(token))
      : await verifyViaBackend(token);

    if (!authorized) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
