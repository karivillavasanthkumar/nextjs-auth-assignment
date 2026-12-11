import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

export async function SiteHeader() {
  const session = await getCurrentSession();
  return (
    <header className="topbar">
      <Link href="/" className="brand">✈ Traveller Portal</Link>
      <nav className="nav" aria-label="Main navigation">
        {session ? <>
          <Link href="/my-trips">My Trips</Link>
          {session.role === "agent" || session.role === "admin" ? <Link href="/agent">Agent</Link> : null}
          {session.role === "admin" ? <Link href="/admin">Admin</Link> : null}
          <span>Hi, {session.name}</span>
          <LogoutButton />
        </> : <Link href="/login">Sign in</Link>}
      </nav>
    </header>
  );
}
