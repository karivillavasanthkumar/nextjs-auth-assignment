import { NextRequest, NextResponse } from "next/server";
import { createPendingToken, MFA_COOKIE, pendingCookieOptions, readPendingToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(MFA_COOKIE)?.value;
  const pending = token ? await readPendingToken(token) : null;
  if (!pending) return NextResponse.json({ error: "Verification session expired. Sign in again." }, { status: 401 });
  if (pending.resendAt > Math.floor(Date.now() / 1000)) return NextResponse.json({ error: "Please wait before requesting another code." }, { status: 429 });
  const nextToken = await createPendingToken(pending.sub);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(MFA_COOKIE, nextToken, pendingCookieOptions);
  return response;
}
