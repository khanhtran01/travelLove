import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

const JWT_SECRET = process.env.JWT_SECRET || "travel-memories-secret-key-change-in-prod-2026"
const key = new TextEncoder().encode(JWT_SECRET)
const COOKIE_NAME = "tm_session"

export interface SessionPayload {
  userId: string
  email: string
  fullName: string | null
  avatarUrl: string | null
  expiresAt: Date
}

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

// Token encryption & decryption with jose
export async function encryptToken(payload: {
  userId: string
  email: string
  fullName: string | null
  avatarUrl: string | null
}): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key)
}

export async function decryptToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    })
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      fullName: (payload.fullName as string) || null,
      avatarUrl: (payload.avatarUrl as string) || null,
      expiresAt: new Date((payload.exp || 0) * 1000),
    }
  } catch (error) {
    return null
  }
}

// Create and set session cookie
export async function createSession(user: {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
}) {
  const token = await encryptToken({
    userId: user.id,
    email: user.email,
    fullName: user.full_name,
    avatarUrl: user.avatar_url,
  })

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })

  return token
}

// Get current session from cookie
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return null
  return await decryptToken(token)
}

// Destroy session cookie
export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
}

// Get authenticated user directly from DB
export async function getCurrentUser() {
  const session = await getSession()
  if (!session?.userId) return null

  try {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        full_name: users.full_name,
        avatar_url: users.avatar_url,
        created_at: users.created_at,
        updated_at: users.updated_at,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1)

    return user || null
  } catch (error) {
    console.error("Error fetching current user:", error)
    return null
  }
}
