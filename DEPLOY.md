# Deploying IICE Kalinga

## 1. MongoDB Atlas (done)
- Network Access → IP Access List includes `0.0.0.0/0` (Active). ✔
- Connection string = your `MONGODB_URL` (already in `.env.local`).

## 2. Deploy on Vercel
1. https://vercel.com → **Add New… → Project** → import `anubrat1606/iice-kalinga`.
2. Framework preset: **Next.js** (auto-detected). Leave build settings default.
3. Add the environment variables below (Settings → Environment Variables), then **Deploy**.

## 3. Environment variables to set on Vercel

### Required (copy the values from your local `.env.local`)
| Key | Value |
|-----|-------|
| `MONGODB_URL` | (copy from `.env.local`) |
| `JWT_SECRET` | (copy from `.env.local` — keep it secret) |
| `ENFORCE_AUTH` | `true` |
| `SEED_TOKEN` | (copy from `.env.local`) |
| `RAZORPAY_KEY_ID` | (copy — test key for now) |
| `RAZORPAY_KEY_SECRET` | (copy — test key for now) |
| `NEXT_PUBLIC_APP_URL` | **your real deployed URL** e.g. `https://iice-kalinga.vercel.app` |
| `CRON_SECRET` | `be54c0a29389fb214ffe5fec020d74668522e4eaa3f83d2131f03677ad311aa5` |

### Email — required for students to actually receive logins & receipts
| Key | Value |
|-----|-------|
| `SMTP_HOST` | e.g. `smtp.gmail.com` / `smtp-relay.brevo.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | your SMTP username |
| `SMTP_PASSWORD` | your SMTP password / app password |
| `EMAIL_FROM` | e.g. `IICE Kalinga <no-reply@yourdomain.com>` |

### SMS — optional (Twilio)
| Key | Value |
|-----|-------|
| `TWILIO_ACCOUNT_SID` | from Twilio console |
| `TWILIO_AUTH_TOKEN` | from Twilio console |
| `TWILIO_FROM_NUMBER` | your Twilio number, e.g. `+1...` |

### Admin alert recipients (optional overrides)
| Key | Value |
|-----|-------|
| `ADMIN_NOTIFY_EMAILS` | comma-separated admin emails |
| `ADMIN_NOTIFY_PHONES` | comma-separated admin phones |

## 4. After first deploy
1. **Seed the database (once):** the seed route is token-guarded in production. Run:
   ```
   curl -X POST https://YOUR_URL/api/dev/seed -H "x-seed-token: YOUR_SEED_TOKEN"
   ```
   (Skip if your Atlas DB already has your real data — seeding only upserts demo/catalogue rows.)
2. **Create your real admin account** (don't rely on demo logins). Either register + promote in the DB, or add via the Staff & Access panel from an existing admin.
3. **Change any demo passwords.**
4. The weekly alerts cron (`/api/cron/alerts`) runs automatically via `vercel.json` and is protected by `CRON_SECRET`.

## 5. Going fully live (when ready for real payments)
- Swap `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` to your **live** keys.
- Point a custom domain at the Vercel project and update `NEXT_PUBLIC_APP_URL`.

## Notes
- `.env.local` is gitignored and never deployed — all secrets live in Vercel's env settings.
- The app degrades gracefully: without SMTP/Twilio it still runs; credentials/receipts just aren't dispatched (admins see them on screen).
