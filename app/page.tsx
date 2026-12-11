import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";

export default async function Home() {
  const session = await getCurrentSession();
  return <main className="container"><section className="card"><div className="eyebrow">Secure traveller workspace</div><h1>One portal. The right access for every role.</h1><p>Sign in with your account, complete the mock multi-factor check, and access the pages permitted for your role.</p><div style={{ marginTop: 22 }}>{session ? <Link className="btn" href="/my-trips">Open my trips</Link> : <Link className="btn" href="/login">Sign in to continue</Link>}</div></section></main>;
}
