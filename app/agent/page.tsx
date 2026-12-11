import { requireRole } from "@/lib/auth";

export default async function AgentPage() {
  const user = await requireRole(["agent", "admin"], "/agent");
  return <main className="container"><section className="card"><div className="eyebrow">Agent workspace</div><h1>Manage customer bookings</h1><p>Signed in as {user.name} ({user.role}). This protected page is available to agents and admins only.</p><div className="grid-cards"><article className="tile"><h2>Booking queue</h2><p>Review pending traveller requests and booking changes.</p></article><article className="tile"><h2>Customer support</h2><p>Manage traveller questions and itinerary updates.</p></article></div></section></main>;
}
