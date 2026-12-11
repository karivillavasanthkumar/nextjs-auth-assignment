import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MFA_COOKIE, readPendingToken } from "@/lib/auth";
import { MfaForm } from "@/components/mfa-form";

export default async function MfaPage() {
  const store = await cookies();
  const token = store.get(MFA_COOKIE)?.value;
  const pending = token ? await readPendingToken(token) : null;
  if (!pending) redirect("/login");
  return <main className="container"><section className="card narrow"><div className="eyebrow">Step 2 of 2</div><h1>Verify it’s you</h1><p>Your password was accepted. Enter the mock one-time code to finish signing in.</p><div className="notice">For this training assignment, use code <strong>123456</strong>.</div><div style={{ marginTop: 22 }}><MfaForm /></div></section></main>;
}
