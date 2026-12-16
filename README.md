# PaySplit Web

Next.js App Router client for PaySplit. The companion FastAPI service is in [`../api`](../api) in this workspace.

**GitHub:** [paysplit-web](https://github.com/Danieljosh-uduma/paysplit-web) · [paysplit-api](https://github.com/Danieljosh-uduma/paysplit-api)

**App guide video:** [Watch how to use PaySplit](https://drive.google.com/file/d/1FbJjkxcfERZeCCJkVryPBZV8OdhCohHU/view?usp=sharing)

## Local setup

Requirements: Node.js 20+ and npm.

```bash
cd web
npm install
cp .env.example .env.local
# Optional for local development; production uses the Render API configured in next.config.ts.
npm run dev
```

The app runs at `http://localhost:3000`; the API defaults to `http://127.0.0.1:8000`. The API service is maintained in the separate [paysplit-api repository](https://github.com/Danieljosh-uduma/paysplit-api).

## Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Optional local development API origin used by the same-origin `/api` proxy. Production targets the Render API from `next.config.ts`. |

The API's `WEB_BASE_URL` must exactly match the browser-facing Vercel origin for credentialed sessions and CORS.

## Pages and demo

- Sign up, sign in, verify email, profile and KYC onboarding.
- Dashboard, wallets, beneficiaries, split rules, split preview and run history.
- Transaction history and details, filters, receipt PDFs, CSV/PDF statement downloads.
- Notifications, password change, profile settings and data export.
- Admin sign in at `/admin/login`, statistics, users, eligible-user test pay-in, and split run details.

For a local demo, start the API with a local SQLite URL, seed it with `cd ../api && DATABASE_URL=sqlite:///./paysplit-demo.db make seed-demo`, and sign in with the one-time generated password printed by the seed command. Provider actions require sandbox credentials; never use real customer data for a demo.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy: Vercel

Import the web repository into Vercel with root directory `.` and deploy; production API requests are rewritten to the Render API configured in `next.config.ts`. Set the API's `WEB_BASE_URL` to the resulting Vercel origin and redeploy the API after changing its environment. The API and web app are published separately as [paysplit-api](https://github.com/Danieljosh-uduma/paysplit-api) and [paysplit-web](https://github.com/Danieljosh-uduma/paysplit-web).
