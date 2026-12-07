# Qube Cinema Nepal (QCN)

The public website for Qube Cinema Nepal's Digital Theater Advertising, plus **QCN Ad Proofs**, the partner app that replaces sending proof videos over WhatsApp.

| URL | What |
|---|---|
| `/` | Public website: network, ad spaces, audience figures, how to book, contact. Content lives in `src/components/site/data.ts`; logo and photos in `public/brand/`. |
| `/app` | Partner app. Sends you to `/app/login` or your role's home (`/app/admin`, `/app/company`, `/app/theatre`). |

Old app links (`/login`, `/admin/...`, `/company/...`, `/theatre/...`) redirect to their `/app/...` versions.

The app has three roles:

- **Super admin** creates logins for product companies and theatres, can see everything, and sees an activity log.
- **Product company** creates a campaign, picks theatres and a date range for each one, then watches the proof videos and accepts or flags each one.
- **Theatre** sees only the campaigns that include it. Each day it taps the date on a calendar and records or uploads a 30-second proof video from a phone.

All dates use Nepal time (Asia/Kathmandu).

## Stack

| | |
|---|---|
| App | Next.js 16 (App Router, Cache Components), TypeScript, Tailwind, shadcn/ui |
| Database | PostgreSQL (Aiven free plan for the demo) with Drizzle ORM |
| Login | Email and password, server-side sessions in Postgres, bcrypt. Only the admin creates accounts. |
| Video storage | Any S3-compatible storage (Backblaze B2 for the demo). Browsers upload directly using presigned URLs. |
| Hosting | Vercel (region `sin1`), plus a daily Vercel Cron job |
| Email | Resend (optional; without it, emails are only logged) |

Videos are recorded in the browser at about 720p and 1.5 Mbps, so a 30-second clip is about 5–6 MB. The database stores only storage keys, never URLs. To change storage provider, change the five `S3_*` variables.

## Setup

### 1. Database: Aiven
1. Create a free PostgreSQL service at aiven.io.
2. Copy the **Service URI** into `DATABASE_URL`.
3. Optional: copy the **CA certificate** into `DATABASE_CA_CERT`, so the server certificate is fully verified.

### 2. Storage: Backblaze B2
1. Create a **private** bucket, for example `qnc-proofs`.
2. Create an application key that can access that bucket.
3. Fill in `S3_ENDPOINT` (for example `https://s3.us-west-004.backblazeb2.com`), `S3_REGION` (for example `us-west-004`), `S3_BUCKET`, `S3_ACCESS_KEY_ID` (the keyID) and `S3_SECRET_ACCESS_KEY` (the applicationKey).
4. Allow uploads from the browser:
   ```bash
   APP_ORIGINS=https://your-app.vercel.app,http://localhost:3000 npm run storage:cors
   ```
   If B2 rejects this, set the CORS rules with the B2 CLI instead (`b2 bucket update --cors-rules ...`). The rules must allow `GET`, `PUT` and `HEAD` from your app's address, with all headers allowed.

### 3. Local
```bash
cp .env.example .env.local     # fill it in
npm install
npm run db:migrate             # create the tables
npm run db:seed                # create the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run db:seed -- --demo      # optional: sample company, 3 theatres and a running campaign
npm run dev
```
Demo logins all use the password `demo-pass-123`: `xtreme@demo.test` (company), and `bigmovies@demo.test`, `lakeside@demo.test`, `terai@demo.test` (theatres).

Camera recording needs HTTPS or `localhost`. To test on a phone against your laptop, use the deployed site or an HTTPS tunnel.

### 4. Vercel
1. Import the repo into Vercel.
2. Add every variable from `.env.example` to the project, including a long random `CRON_SECRET`.
3. Use Node.js 22 or later. The AWS SDK needs it from 2027.
4. Deploy. `vercel.json` pins functions to Singapore (`sin1`) and runs `/api/cron/daily` at 12:15 UTC (6:00 pm in Nepal). That job:
   - emails theatres that haven't uploaded today's video yet;
   - deletes videos `RETENTION_DAYS` (default 60) days after their booking ended, to stay inside free storage. The record of each day is kept.

## Scripts
| | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | Checks |
| `npm run db:generate` | Create a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed [-- --demo]` | Create the admin (and demo data) |
| `npm run storage:cors` | Set CORS rules on the bucket |

## Code map
```
src/app/page.tsx            public website (sections); src/components/site/* charts, network table, content
src/db/schema.ts            tables: organizations, users, sessions, campaigns, bookings, proofs, audit_logs
src/lib/auth.ts, session.ts login, sessions, role checks
src/lib/data.ts             queries that check who can see what
src/lib/storage.ts          S3 client (presigned upload and download)
src/app/app/admin|company|theatre/actions.ts   server actions; each one checks the user's role again
src/components/upload-dialog.tsx           in-browser recorder and direct upload
src/app/api/proofs/[id]/*   checks access, then redirects to a short-lived signed URL
src/app/api/cron/daily      reminders and cleanup
```

## Known limits (demo)
- One video per theatre per day per campaign. Proof for walls and vending machines is not tracked separately.
- Each upload is a single request, with no resume. That's fine for 5–6 MB clips, but a weak connection may need a retry.
- Vercel's free plan is for non-commercial use, and Vercel Cron runs only once a day on that plan.
