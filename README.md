# TENCOINX Admin Dashboard

Premium internal administration console for TENCOINX — fintech / digital wallets / payments / virtual cards.

This application is an **administrator** control panel (not the customer mobile app). It ships with a clearly labeled **DEMO MODE** that seeds fictitious customers, wallets, transactions, KYC cases, and support tickets so the full UI and workflows can be exercised locally without live provider credentials.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + Radix/shadcn-style primitives
- Lucide icons + Recharts
- SQLite via `better-sqlite3` + Drizzle ORM
- Iron Session (HTTP-only cookies)
- Zod validation + Vitest unit tests

## Quick start

```bash
npm install
cp .env.example .env.local
npm run db:setup
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

### Appearance

Use the sun/moon toggle in the header (or **Settings → Appearance**) to switch **Light**, **Dark**, or **System**. Preference is stored in the browser. The console is responsive for mobile and desktop.

### Demo admin accounts

Password for all seeded admins: `TencoinxAdmin!2026`

| Email | Role |
| --- | --- |
| `admin@tencoinx.com` | Super Administrator |
| `operations@tencoinx.com` | Operations Administrator |
| `finance@tencoinx.com` | Finance Administrator |
| `compliance@tencoinx.com` | Compliance Officer |
| `support@tencoinx.com` | Customer Support Agent |
| `analyst@tencoinx.com` | Read-Only Analyst |
| `shareholder1@tencoinx.com` | Shareholder (approves admin withdrawals) |
| `shareholder2@tencoinx.com` | Shareholder (approves admin withdrawals) |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on port **3847** |
| `npm run build` / `npm start` | Production build & serve |
| `npm run db:setup` | Migrate + seed demo data |
| `npm run db:seed -- --force` | Reseed (destructive) |
| `npm test` | Unit tests |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Environment

See `.env.example`.

- `SESSION_SECRET` — required (≥32 chars)
- `DEMO_MODE=true` — seeds/labels demo data
- `DATABASE_PATH` — SQLite file location
- Provider keys (`CARD_ISSUER_API_KEY`, payout/KYC/FX/email/SMS) — leave unset until configured. The UI shows **unconfigured** states instead of inventing successful provider responses.

## Architecture notes

- **Auth**: server-validated login, rate limiting, HTTP-only session cookies, audit logging for auth events
- **RBAC**: role permissions enforced in middleware (page paths), API routes, and nav visibility
- **Money**: amounts stored as integer minor units; NGN and USD never summed as one currency
- **Ledger**: wallet adjustments create immutable ledger + transaction rows
- **Withdrawals**: approval ≠ paid — approval only moves status to `approved`
- **Cards**: full PAN/CVV never exposed; issuer actions check configuration state
- **Demo banner**: visible whenever `DEMO_MODE=true`

## Modules

Dashboard, Customers, Wallets/Ledger, Transactions, Deposits, Withdrawals, **Profit**, **Admin Withdraw** (fiat/crypto with shareholder dual-approval), Virtual Cards, Pricing, Exchange Rates, Integrations, Compliance/KYC, Risk, Support, Notifications, Reports/Analytics, Reconciliation, **Team Worker Verification**, **Team Guarantees**, Team & Permissions, Audit Logs, System Health, Settings, Global Search.

## Production readiness checklist

Before production:

1. Replace SQLite with managed PostgreSQL if required by scale/ops policy
2. Configure real provider credentials and webhook signature verification
3. Enforce MFA challenge flow for privileged roles (flag is seeded; wire TOTP provider)
4. Connect email for password recovery
5. Run security review, penetration testing, and compliance/legal review for Nigerian payment/card requirements
6. Set a strong unique `SESSION_SECRET` and disable demo seeding

## License

Proprietary — TENCOINX / EMMPAY TECHNOLOGY LIMITED.
