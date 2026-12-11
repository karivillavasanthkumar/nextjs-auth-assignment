import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export type UserRole = "traveller" | "agent" | "admin";
export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
};

// Demo accounts only. Passwords are stored as scrypt hashes, never as plain text.
function makePasswordHash(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

const demoUsers: User[] = [
  { id: "u-traveller", name: "Tara Traveller", email: "traveller@example.com", role: "traveller", passwordHash: `${"demo-traveller-salt"}:${makePasswordHash("Travel@123", "demo-traveller-salt")}` },
  { id: "u-agent", name: "Aarav Agent", email: "agent@example.com", role: "agent", passwordHash: `${"demo-agent-salt"}:${makePasswordHash("Agent@123", "demo-agent-salt")}` },
  { id: "u-admin", name: "Aditi Admin", email: "admin@example.com", role: "admin", passwordHash: `${"demo-admin-salt"}:${makePasswordHash("Admin@123", "demo-admin-salt")}` },
];

export function findUserByEmail(email: string) {
  return demoUsers.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

export function verifyPassword(password: string, stored: string) {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function publicUser(user: User) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// Used only to create a strong secret locally if you need one.
export function generateDemoSalt() {
  return randomBytes(16).toString("hex");
}
