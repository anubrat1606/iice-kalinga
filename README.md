# IICE Kalinga — Educational ERP · LMS · CRM · Student Platform

A premium, enterprise-grade education platform with the polish of a modern SaaS product
(Stripe / Linear / Vercel / Arc). Built on Next.js 15, React 19, TypeScript, Tailwind CSS,
shadcn-style primitives, and Framer Motion.

> **Status — Phase 1 complete & verified.** The custom design system and the entire premium
> public website are production-quality, responsive, dual-theme, and pass `next build` with
> zero type errors. Subsequent phases (database, portals, payments, integrations) are scoped
> in the roadmap below.

---

## ✨ Quick start

```bash
npm install
cp .env.example .env.local   # fill in values as you wire up each integration
npm run dev                  # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

### Demo login

The login flow is wired to a seeded set of accounts (Phase 2 swaps this for the database +
hashed passwords + JWT sessions):

| Role    | Email              | Password   |
| ------- | ------------------ | ---------- |
| Student | `student@iice.dev` | `demo1234` |
| Admin   | `admin@iice.dev`   | `demo1234` |
| Faculty | `faculty@iice.dev` | `demo1234` |

---

## 🎨 Design system

A custom token-driven system lives in `tailwind.config.ts` + `src/app/globals.css`.

- **Brand** — indigo → violet signature gradient (`--brand-*` scale, `.text-gradient`,
  `bg-gradient-brand`).
- **Theme** — full light + dark via CSS variables and `next-themes` (defaults to dark).
- **Typography** — Plus Jakarta Sans (display), Inter (body/UI), Geist Mono (numbers/code),
  all via `next/font`.
- **Surfaces** — glassmorphism (`.glass`, `.glass-strong`), layered cards (`.card-surface`),
  soft/elevated shadow scale, grid & dot backgrounds, gradient hairline borders.
- **Motion** — reusable `Reveal`, `StaggerGroup`, `CountUp`; all respect `prefers-reduced-motion`.
- **Primitives** — `src/components/ui/*` (Button, Card, Badge, Input, Textarea, Label,
  Accordion, Separator) in the shadcn/ui convention, custom-polished.

---

## 🧱 Project structure

```
src/
├── app/
│   ├── (marketing)/            # Public site — shares header + footer
│   │   ├── page.tsx            # Landing (hero, stats, why-us, courses, features, testimonials, faq, cta)
│   │   ├── about/ courses/ contact/ inquiry/ verify-certificate/
│   │   └── layout.tsx
│   ├── (auth)/                 # Split-screen auth shell
│   │   ├── login/ register/ forgot-password/
│   │   └── layout.tsx
│   ├── api/                    # Working API routes
│   │   ├── inquiry/            # Lead capture + WhatsApp/SMS/email fan-out
│   │   ├── contact/  verify-certificate/
│   │   └── auth/login · register · forgot/
│   ├── layout.tsx  globals.css  manifest.ts  not-found.tsx
├── components/
│   ├── ui/                     # Design-system primitives
│   ├── site/                   # Header, footer, sections, cards, forms
│   ├── auth/                   # Auth form
│   ├── motion/                 # Reveal / CountUp
│   └── providers/              # Theme provider
├── config/site.ts              # Nav, contact, roles, lead statuses
├── data/                       # Seed content (courses, marketing, certificates, demo users)
└── lib/                        # utils, validation, notifications
```

---

## ✅ What's implemented (Phase 1)

**Public website — fully built, animated, responsive, dual-theme:**

- **Landing page** — animated aurora hero with a floating glass dashboard preview, animated
  stat counters, trusted-by marquee, interactive "why choose us" cards, featured courses,
  bento platform-features, an auto-playing testimonial carousel, FAQ accordion, and a
  gradient CTA.
- **Courses** — live search + animated category filtering with shared-layout transitions.
- **About** — mission, vision, animated impact stats, values.
- **Inquiry (lead capture)** — a polished form with inline validation, loading/success states,
  course pre-selection via `?course=`, and a working API route that:
  - generates a Lead ID + timestamp + status,
  - formats the exact `NEW STUDENT INQUIRY` admin alert,
  - fans out to admin WhatsApp, student WhatsApp/SMS, and email (env-guarded senders that
    activate the moment credentials are provided), and
  - includes basic in-memory rate limiting.
- **Contact** — channel cards + validated message form + API route.
- **Verify Certificate** — public verification UI checking a seeded certificate store via API.
- **Auth** — premium split-screen login / register / forgot-password with password strength,
  show/hide, inline validation, and demo-account sign-in.
- **System** — PWA manifest, SEO metadata, custom 404, accessible focus rings, refined
  scrollbars, `prefers-reduced-motion` support.

---

## 🗺️ Roadmap (next phases)

The architecture (route groups, RBAC roles, lead statuses, the notification layer, API
contracts) is already laid so these slot in cleanly:

**Phase 2 — Data & Auth backbone**
- MongoDB Atlas + Mongoose models for all collections (`users, roles, permissions, students,
  faculty, counselors, courses, modules, resources, enrollments, payments, receipts, invoices,
  attendance, exams, examRegistrations, results, certificates, leads, notifications, tickets,
  auditLogs`) with indexes & relationships.
- JWT + httpOnly sessions, bcrypt, RBAC middleware, admin 2FA, email verification, audit logging.
- Persist inquiries as leads; activate WhatsApp Cloud API + Twilio + SMTP senders.

**Phase 3 — Admin & CRM**
- Premium admin dashboard (revenue/student growth, lead funnel, course popularity charts).
- Student management (CRUD, suspend/restore, profiles), Lead CRM (assignment, follow-ups,
  call tracking, timeline), course management.

**Phase 4 — Student / Faculty portals & LMS**
- Student dashboard, My Courses with module/resource tracking, notes portal (enrolled-only),
  attendance, exam registration, hall tickets, results & downloadable PDFs.
- Faculty portal (upload notes, mark attendance, assignments, submissions).

**Phase 5 — Commerce, certificates, reporting**
- Razorpay enrollment → invoice/receipt, exam fees, refunds/scholarships/discounts.
- Auto-generated QR certificates wired to the existing verification portal.
- CSV/Excel/PDF reporting, global command palette, bulk import, multi-branch/campus.

---

## 🚀 Deployment

- **App** → Vercel (set all `.env` vars in the project settings).
- **Database** → MongoDB Atlas (`MONGODB_URL`).
- **Storage** → Cloudinary. **Payments** → Razorpay. **Messaging** → WhatsApp Cloud API + Twilio.

See `.env.example` for the full list of required variables.
