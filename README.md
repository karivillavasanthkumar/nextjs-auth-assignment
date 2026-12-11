# Next.js Authentication Assignment — Login, Sessions, Roles & MFA

A training implementation of the requirements in **Authentication in Next.js: Who Are You, and What Can You Do?** It includes Assignment A (Login and Session) and Assignment B (Roles, Protected Pages and MFA).

## 1. Requirements implemented

### Assignment A — Login and Session
- Small demo user list with `traveller`, `agent`, and `admin` roles.
- Passwords are stored as scrypt hashes (not plain text).
- Login form uses React Hook Form + Zod.
- `POST /api/login` verifies credentials and creates a short-lived signed MFA-pending JWT.
- After MFA, the signed session JWT is stored in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie.
- JWT secret is read from `.env.local` (`AUTH_SECRET`).
- `POST /api/logout` clears both auth cookies.
- `GET /api/me` returns the authenticated user, or HTTP 401.
- Header displays the signed-in user's name and Logout button.

### Assignment B — Roles, Protected Pages and MFA
- `/my-trips`: traveller, agent, admin.
- `/agent`: agent and admin.
- `/admin`: admin only.
- Unauthenticated users are redirected to `/login?returnTo=...` and returned to the requested page after sign-in.
- Authenticated users without the required role are redirected to a 403 page.
- Every protected page verifies the signed session on the server. `/api/me` also verifies the cookie on the server.
- Mock MFA code: `123456`, maximum 3 failed attempts, resend timer.
- README includes the role-to-page access table below.

| Role | `/my-trips` | `/agent` | `/admin` |
|---|---:|---:|---:|
| Traveller | Yes | No (403) | No (403) |
| Agent | Yes | Yes | No (403) |
| Admin | Yes | Yes | Yes |

## 2. Run locally

Use Node.js 20.9 or later. From the project folder:

```bash
npm install
```

Create `.env.local` in the project root. Copy `.env.example` and replace the value with a unique secret of at least 32 characters. For example, generate one in PowerShell:

```powershell
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Put the generated value after `AUTH_SECRET=` in `.env.local`.

Start the app:

```bash
npm run dev
```

Open http://localhost:3000.

> The Secure cookie flag is enabled. Modern browsers treat `localhost` as a secure context. If you test on a non-local HTTP address, use HTTPS.

## 3. Demo accounts

| Role | Email | Password | MFA code |
|---|---|---|---|
| Traveller | `traveller@example.com` | `Travel@123` | `123456` |
| Agent | `agent@example.com` | `Agent@123` | `123456` |
| Admin | `admin@example.com` | `Admin@123` | `123456` |

These are demo-only credentials. Do not use them in a real deployment.

## 4. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/login` | Verify email/password and begin MFA |
| POST | `/api/mfa/verify` | Verify the mock MFA code and issue session cookie |
| POST | `/api/mfa/resend` | Restart mock MFA resend window |
| POST | `/api/logout` | Clear session and pending-MFA cookies |
| GET | `/api/me` | Return the current server-verified user |

## 5. Manual test checklist

1. Sign in as each demo account and complete MFA with `123456`.
2. Confirm the header shows the correct name and Logout button.
3. Visit `/my-trips` as all three roles.
4. Visit `/agent` as traveller (403), agent (allowed), and admin (allowed).
5. Visit `/admin` as traveller and agent (403), then as admin (allowed).
6. Open `/admin` in a private/incognito window; confirm redirect to login and return after successful sign-in as admin.
7. Enter an incorrect MFA code three times; confirm the pending flow is locked and login is required again.
8. Click Logout; confirm `/api/me` returns 401.
9. In browser DevTools → Application/Storage → Cookies, confirm `travel_session` is HttpOnly, Secure and SameSite=Lax. JavaScript cannot read an HttpOnly cookie.

## 6. Suggested GitHub workflow (trainer asks for at least two commits per task)

```bash
# Assignment A — make at least two meaningful commits
git add app/api/login app/api/logout app/api/me lib/auth.ts lib/users.ts components/login-form.tsx components/logout-button.tsx components/site-header.tsx app/login app/layout.tsx app/globals.css
git commit -m "Build login and JWT session flow"
git add app/api/mfa components/mfa-form.tsx app/mfa README.md .env.example
git commit -m "Add MFA verification and document session APIs"

# Assignment B — make at least two meaningful commits
git add app/my-trips app/agent app/admin app/forbidden
 git commit -m "Add server-protected role-based pages"
git add README.md
 git commit -m "Document role access rules and manual security tests"
```

Create an empty GitHub repository, then connect and push it:

```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nextjs-auth-assignment.git
git push -u origin main
```

Replace the URL with your own repository URL. Never commit `.env.local` or real secrets.

## Notes

- This is a local training/demo app with an in-memory user list. A production app should use a persistent database, per-user salts, rate limiting, CSRF protections appropriate to its deployment, real email/SMS MFA delivery, key rotation, audit logging, and a managed identity provider where appropriate.
- GitHub/Google OAuth and refresh-token flow are stretch items in the training slide, not required for the core A/B assignment. They are not configured because they require provider credentials.
