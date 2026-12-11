import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, MFA_COOKIE, pendingCookieOptions, readPendingToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { findUserByEmail, publicUser } from "@/lib/users";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(MFA_COOKIE)?.value;
  const pending = token ? await readPendingToken(token) : null;
  if (!pending) return NextResponse.json({ error: "Your verification session expired. Please sign in again.", locked: true }, { status: 401 });
  const body = await request.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  if (code !== "123456") {
    const attempts = pending.attempts + 1;
    const response = NextResponse.json({ error: attempts >= 3 ? "Too many incorrect codes. Please sign in again." : "Invalid code. Try again.", attemptsLeft: Math.max(0, 3 - attempts), locked: attempts >= 3 }, { status: 401 });
    if (attempts >= 3) response.cookies.set(MFA_COOKIE, "", { ...pendingCookieOptions, maxAge: 0 });
    else {
      // Reissue a short-lived signed pending token with the updated attempt count.
      const { SignJWT } = await import("jose");
      const secret = process.env.AUTH_SECRET;
      if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set in .env.local (32+ characters).");
      const updated = await new SignJWT({ attempts, resendAt: pending.resendAt }).setProtectedHeader({ alg: "HS256" }).setSubject(pending.sub).setIssuedAt().setExpirationTime("5m").sign(new TextEncoder().encode(secret));
      response.cookies.set(MFA_COOKIE, updated, pendingCookieOptions);
    }
    return response;
  }
  // The demo users are resolved by their immutable IDs after MFA; never trust a role supplied by the browser.
  const emailById: Record<string, string> = { "u-traveller": "traveller@example.com", "u-agent": "agent@example.com", "u-admin": "admin@example.com" };
  const user = emailById[pending.sub] ? findUserByEmail(emailById[pending.sub]) : undefined;
  if (!user) return NextResponse.json({ error: "Account not found. Please sign in again." }, { status: 401 });
  const sessionToken = await createSessionToken({ sub: user.id, name: user.name, email: user.email, role: user.role });
  const response = NextResponse.json({ ok: true, user: publicUser(user) });
  response.cookies.set(SESSION_COOKIE, sessionToken, sessionCookieOptions);
  response.cookies.set(MFA_COOKIE, "", { ...pendingCookieOptions, maxAge: 0 });
  return response;
}
