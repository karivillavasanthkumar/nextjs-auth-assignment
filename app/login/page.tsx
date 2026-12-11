import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  if (await getCurrentSession()) redirect("/my-trips");
  return <main className="container"><section className="card narrow"><div className="eyebrow">Welcome back</div><h1>Sign in</h1><p>Enter your account details to continue to the verification step.</p><Suspense fallback={<p>Loading sign-in form…</p>}><LoginForm /></Suspense><div className="demo"><strong>Demo accounts</strong><br/>Traveller: traveller@example.com / Travel@123<br/>Agent: agent@example.com / Agent@123<br/>Admin: admin@example.com / Admin@123</div><p className="footer-note">Demo only: use the mock MFA code 123456 after password verification.</p></section></main>;
}
