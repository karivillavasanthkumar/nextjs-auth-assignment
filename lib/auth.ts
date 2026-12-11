import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserRole } from "@/lib/users";

export const SESSION_COOKIE = "travel_session";
export const MFA_COOKIE = "travel_mfa_pending";
const SESSION_SECONDS = 60 * 60;
const MFA_SECONDS = 5 * 60;

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set in .env.local and contain at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
};

type PendingPayload = { sub: string; attempts: number; resendAt: number };

export async function createSessionToken(user: SessionPayload) {
  return new SignJWT({ name: user.name, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());
}

export async function readSessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.name !== "string" || typeof payload.email !== "string" || !["traveller", "agent", "admin"].includes(String(payload.role))) return null;
    return { sub: payload.sub, name: payload.name, email: payload.email, role: payload.role as UserRole };
  } catch {
    return null;
  }
}

export async function createPendingToken(userId: string) {
  const now = Math.floor(Date.now() / 1000);
  const payload: PendingPayload = { sub: userId, attempts: 0, resendAt: now + 30 };
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${MFA_SECONDS}s`)
    .sign(secretKey());
}

export async function readPendingToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.attempts !== "number" || typeof payload.resendAt !== "number") return null;
    return { sub: payload.sub, attempts: payload.attempts, resendAt: payload.resendAt };
  } catch {
    return null;
  }
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return token ? readSessionToken(token) : null;
}

export async function requireSession(returnTo: string) {
  const session = await getCurrentSession();
  if (!session) redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  return session;
}

export async function requireRole(allowed: UserRole[], returnTo: string) {
  const session = await requireSession(returnTo);
  if (!allowed.includes(session.role)) redirect("/forbidden");
  return session;
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_SECONDS,
};

export const pendingCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: MFA_SECONDS,
};
