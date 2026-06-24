# IICE Kalinga — Setup & Deployment Guide

A complete, step-by-step runbook to take this platform from local demo → live production.

> **How the app behaves without config:** everything runs in **demo mode** (seed data, simulated
> payments/email) until you provide credentials. Each integration is independent — add what you need,
> when you need it. The only **required** path to "real & live" is **Phase 1**.

---

## Step 0 — Run locally (5 minutes)

```bash
npm install
cp .env.example .env.local      # already done for you if .env.local exists
npm run dev
```

Open <http://localhost:3000>. Demo logins:

| Role    | Email               | Password   |
|---------|---------------------|------------|
| Admin   | `admin@iice.dev`    | `demo1234` |
| Faculty | `faculty@iice.dev`  | `demo1234` |
| Student | `student@iice.dev`  | `demo1234` |

---

## Phase 1 — Go live with real data (REQUIRED) 🔴

### Step 1 — MongoDB Atlas
1. Create a free **M0** cluster at <https://www.mongodb.com/atlas>.
2. **Database Access** → add a user (username + password).
3. **Network Access** → add IP `0.0.0.0/0` (or your IP for local-only).
4. **Connect → Drivers** → copy the connection string.
5. In `.env.local`:
   ```
   MONGODB_URL="mongodb+srv://USER:PASSWORD@cluster.mongodb.net/iice-kalinga?retryWrites=true&w=majority"
   ```

### Step 2 — Auth secret
Already generated in your `.env.local` (`JWT_SECRET`). To rotate it:
```bash
openssl rand -base64 48
```

### Step 3 — Seed the database (one time)
With `MONGODB_URL` set, restart `npm run dev`, then:
```bash
curl -X POST http://localhost:3000/api/dev/seed
```
This populates Atlas with the demo dataset so nothing is empty.

### Step 4 — Enforce authentication
In `.env.local` set `ENFORCE_AUTH="true"` and restart. Now `/admin`, `/faculty`,
`/student` require a real signed-in session with the correct role.

✅ **You now have a real, multi-user app on live data.**

---

## Phase 2 — Connect services (OPTIONAL, independent) 🟡

Fill the matching block in `.env.local`, restart, done.

| Service        | Where to get keys                          | Env keys |
|----------------|--------------------------------------------|----------|
| **Email/SMTP** | Gmail app-password, Resend, AWS SES        | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` |
| **Razorpay**   | dashboard.razorpay.com → API Keys          | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` |
| **WhatsApp**   | Meta → WhatsApp Cloud API                  | `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `ADMIN_WHATSAPP_NUMBERS` |
| **SMS**        | console.twilio.com                         | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` |
| **Uploads**    | cloudinary.com dashboard                   | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |

---

## Phase 3 — Deploy to Vercel 🚀

### Step 5 — Push to GitHub
Already initialised and pushed (see repo). Future changes:
```bash
git add -A
git commit -m "your message"
git push
```

### Step 6 — Import to Vercel
1. <https://vercel.com> → **Add New → Project** → import this GitHub repo.
2. Framework preset auto-detects **Next.js** — no build config needed.

### Step 7 — Environment variables on Vercel
Project → **Settings → Environment Variables** → add the **same keys** from `.env.local`:
- Set `NEXT_PUBLIC_APP_URL` to your real domain (e.g. `https://iicekalinga.edu.in`).
- Set `ENFORCE_AUTH="true"`.
- Add `MONGODB_URL`, `JWT_SECRET`, `SEED_TOKEN`, and any Phase-2 keys.

### Step 8 — Seed production (one time)
```bash
curl -X POST https://YOUR-DOMAIN/api/dev/seed -H "x-seed-token: YOUR_SEED_TOKEN"
```

### Step 9 — Custom domain
Vercel → **Settings → Domains** → add your domain and follow the DNS instructions.

---

## Pre-flight checklist

- [ ] `npm run lint` and `npm run typecheck` pass
- [ ] `MONGODB_URL` set + DB seeded
- [ ] `JWT_SECRET` is a strong unique value (not the example)
- [ ] `ENFORCE_AUTH="true"` in production
- [ ] All secrets set in Vercel (never committed)
- [ ] Razorpay in **live** mode (not test keys) before taking real payments
- [ ] Custom domain + HTTPS active

---

## Security notes

- `.env.local` is gitignored — **never commit secrets**. Set them in Vercel's dashboard.
- Demo passwords are plaintext **for demo only**; real accounts use bcrypt hashing.
- `/api/dev/seed` requires `SEED_TOKEN` in production.
