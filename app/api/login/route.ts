import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPendingToken, MFA_COOKIE, pendingCookieOptions } from "@/lib/auth";
import { findUserByEmail, verifyPassword } from "@/lib/users";

const schema = z.object({ email: z.string().email(), password: z.string().min(8) });

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  const user = findUserByEmail(parsed.data.email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }
  const token = await createPendingToken(user.id);
  const response = NextResponse.json({ ok: true, next: "/mfa" });
  response.cookies.set(MFA_COOKIE, token, pendingCookieOptions);
  return response;
}
