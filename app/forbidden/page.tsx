import Link from "next/link";
export default function ForbiddenPage() {
  return <main className="container"><section className="card narrow"><div className="eyebrow">403 · Forbidden</div><h1>Not allowed</h1><p>You are signed in, but your account role does not have permission to view this page.</p><Link className="btn" href="/my-trips">Return to My Trips</Link></section></main>;
}
