import { requireRole } from "@/lib/auth";

export default async function AdminPage() {
  const user = await requireRole(["admin"], "/admin");
  return <main className="container"><section className="card"><div className="eyebrow">Administrator workspace</div><h1>Admin dashboard</h1><p>Welcome, {user.name}. Only the admin role can access full system controls.</p><div className="grid-cards"><article className="tile"><h2>User access</h2><p>Review account roles and access policy.</p></article><article className="tile"><h2>System overview</h2><p>Review portal activity and configuration.</p></article></div></section></main>;
}
