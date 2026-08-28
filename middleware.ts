import { NextResponse, type NextRequest } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = process.env.JWT_SECRET || "travel-memories-secret-key-change-in-prod-2026"
const key = new TextEncoder().encode(JWT_SECRET)
const COOKIE_NAME = "tm_session"

const protectedPaths = [
  "/dashboard",
  "/trips",
  "/expenses",
  "/media",
  "/gold",
  "/profile",
  "/settings",
]

const authPaths = ["/login", "/register"]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(COOKIE_NAME)?.value

  let isAuthenticated = false
  if (token) {
    try {
      await jwtVerify(token, key, { algorithms: ["HS256"] })
      isAuthenticated = true
    } catch {
      isAuthenticated = false
    }
  }

  const isProtectedPath = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  )
  const isAuthPath = authPaths.some((path) => pathname === path)

  // If user is not authenticated and trying to access protected route -> redirect to /login
  if (isProtectedPath && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url)
    return NextResponse.redirect(loginUrl)
  }

  // If user is authenticated and trying to access login/register -> redirect to /dashboard
  if (isAuthPath && isAuthenticated) {
    const dashboardUrl = new URL("/dashboard", request.url)
    return NextResponse.redirect(dashboardUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
