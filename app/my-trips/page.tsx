import { requireRole } from "@/lib/auth";

export default async function MyTripsPage() {
  const user = await requireRole(["traveller", "agent", "admin"], "/my-trips");
  return <main className="container"><section className="card"><div className="eyebrow">Traveller workspace</div><h1>My Trips</h1><p>Welcome, {user.name}. This page is available to every authenticated role.</p><div className="grid-cards"><article className="tile"><span className="pill">Upcoming</span><h2 style={{ marginTop: 14 }}>Coastal Escape</h2><p>Visakhapatnam → Goa<br/>18 January 2027</p></article><article className="tile"><span className="pill">Saved</span><h2 style={{ marginTop: 14 }}>Mountain Weekend</h2><p>Hyderabad → Ooty<br/>Planning stage</p></article></div></section></main>;
}
