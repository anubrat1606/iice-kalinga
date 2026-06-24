import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/jwt";

const ADMIN_ROLES = ["super_admin", "admin", "counselor", "finance"];

// Auth enforcement is OFF by default so the seed-data demo stays open.
// Set ENFORCE_AUTH=true (with MONGODB_URL + real users) to protect portals.
const ENFORCED = process.env.ENFORCE_AUTH === "true";

export async function middleware(req: NextRequest) {
  if (!ENFORCED) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const isAdmin = ADMIN_ROLES.includes(session.role);
  const denied =
    (pathname.startsWith("/admin") && !isAdmin) ||
    (pathname.startsWith("/faculty") && session.role !== "faculty" && !isAdmin) ||
    (pathname.startsWith("/student") && session.role !== "student" && !isAdmin);

  if (denied) {
    const url = req.nextUrl.clone();
    url.pathname = isAdmin ? "/admin" : session.role === "faculty" ? "/faculty" : "/student/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/faculty/:path*", "/student/:path*"],
};
