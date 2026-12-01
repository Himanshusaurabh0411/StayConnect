# StayConnect — Codebase & Sync Guide (VS Code + Antigravity + GitHub + Vercel)

## How Everything Stays Synced Automatically

1. **Antigravity ↔ VS Code (Instant Disk Sync)**
   - Both **Antigravity** and **VS Code** work on the exact same folder on your Mac: `/Users/himanshusaurabh/Downloads/StayConnect`.
   - Any file edited in Antigravity appears immediately inside VS Code (and vice versa).
   - `.vscode/settings.json` enables `files.autoSave: "onFocusChange"` and `git.autofetch: true` so both editors stay in sync without unsaved conflicts.

2. **VS Code / Antigravity ↔ GitHub**
   - Your Git remote `origin` points to `https://github.com/Himanshusaurabh0411/StayConnect.git` (`main` branch).
   - Every commit + push (`git push origin main`, or clicking **Sync Changes** in VS Code's Source Control tab) updates GitHub.

3. **GitHub ↔ Vercel Production**
   - Your Vercel project (`stayconnect`) has its Root Directory set to `apps/web` and auto-deploys every push on `main` to `https://stayconnect-seven.vercel.app/`.

---

## Where Each Part of the App Lives

Inside `apps/web/` (your live full-stack Next.js 16 application):

- **Database Schema & Seed (`apps/web/prisma/`)**
  - `schema.prisma` — All PostgreSQL tables (`User`, `OtpCode`, `Property`, `Room`, `Bed`, `Booking`, `RentalAgreement`, `ServiceTicket`, `SubmeterBill`, `Conversation`, `Message`, `PropertyVisit`, `RoommateProfile`, `RoommateConnection`, `Review`, `UserReport`, `KycVerification`, `AuditLog`).
  - `seed.ts` — Seeds sample users and 30 Indian student properties (including Delhi & Noida hubs).

- **Backend Security & Core Utilities (`apps/web/src/lib/` & `apps/web/src/proxy.ts`)**
  - `auth.ts` — JWT session signing/verification (`jose`), DB-verified `requireAuth` / `requireHostOrStaff` / `requireAdmin`, OTP hashing, Indian phone normalization (`+91 XXXXX XXXXX`).
  - `prisma.ts` — Singleton Prisma client favoring `DATABASE_URL_POOLED`.
  - `rate-limit.ts` — Sliding-window rate limiter (Upstash Redis REST + in-memory fallback).
  - `validations.ts` — Strict Zod schemas for every POST/PATCH endpoint.
  - `audit.ts` — Immutable `AuditLog` writer.
  - `proxy.ts` — Edge security headers (`X-Frame-Options`, `nosniff`, `no-store` on `/api/*`).

- **Backend API Endpoints (`apps/web/src/app/api/`)**
  - `auth/` — `request-otp`, `verify-otp`, `login`, `guest-login`, `logout`, `me`
  - `properties/` — Search/filter/paginate/create/update/archive listings
  - `bookings/` — Atomic bed-locking token reservations & status updates
  - `tickets/`, `visits/`, `billing/submeter/`, `agreements/[bookingId]/` — Ownership-checked host & tenant workflows
  - `chat/` — Participant-verified conversations & messages
  - `roommates/` — Profile directory + mutual `connections/` handshake
  - `reviews/`, `reports/`, `upload/` (Vercel Blob), `verify/` (Aadhaar, PAN, Student ID), `admin/` (verifications, reports, analytics), `health/`

- **Frontend Pages & Components (`apps/web/src/app/` & `apps/web/src/components/`)**
  - `/` (`page.tsx`) — Landing page with scroll-parallax hero, Delhi & Noida city hubs, Featured stays, True Cost calculator, Testimonials.
  - `/properties` & `/properties/[id]` — Search, city/locality filters, True Cost breakdown, visit scheduler, token booking, resident reviews.
  - `/roommates` & `/roommates/dashboard` — Compatibility discovery and connection dashboard.
  - `/auth/login`, `/verify`, `/owner`, `/dashboard`, `/admin`, `/safety`, `/saved`.

---

## Useful Commands Inside VS Code (`Terminal -> Run Task...`)

- `StayConnect: Start Dev Server (Web + API)` — Starts local Next.js server on `http://localhost:3000`.
- `StayConnect: Build & Typecheck` — Verifies TypeScript and Next.js production build.
- `StayConnect: Push Schema & Seed Database` — Creates PostgreSQL tables and seeds data once `DATABASE_URL` is set in `apps/web/.env`.
- `StayConnect: Open Prisma Studio (View Database)` — Visual table viewer for inspecting database rows.
- `StayConnect: Run Security & API Integration Tests` — Runs `scripts/verify-api-security.ts` against `http://localhost:3000`.
