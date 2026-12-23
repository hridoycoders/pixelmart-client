# PixelMart Client

Frontend repository for the PixelMart digital product marketplace.

**Current status:** the marketplace UI is implemented through Phase 6 - authentication pages, product discovery/search, product details with reviews and AI recommendations, checkout with hosted SSLCOMMERZ payment, payment result pages, buyer/seller/admin dashboards, seller product management with secure uploads, seller applications and profile pages.

## Implemented Pages

| Area | Routes |
|------|--------|
| Public | `/`, `/explore`, `/products/[id]`, `/become-seller`, `/about`, `/contact`, `/privacy`, `/terms` |
| Auth | `/login`, `/register`, `/profile`, `/unauthorized` |
| Buyer | `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled`, `/dashboard/buyer` |
| Seller | `/dashboard/seller`, `/dashboard/seller/products`, `/dashboard/seller/products/new` |
| Admin | `/dashboard/admin` |

All data comes from the real backend API (`NEXT_PUBLIC_API_URL`); there is no demo/hardcoded marketplace data. Payment success is only shown after the backend confirms the verified payment status.

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 with shadcn/ui components and CSS-variable theme tokens
- **Animations**: Framer Motion (configured with reduced-motion support)
- **Auth client**: Better Auth React client (`better-auth/react`)
- **Icons**: lucide-react

## Architecture Documentation

The six central architecture documents are maintained in the **Server repository** under [`docs/`](https://github.com/hridoycoders/pixelmart-server/tree/master/docs):

- [PROJECT_ARCHITECTURE.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/PROJECT_ARCHITECTURE.md) — Full system architecture
- [DATABASE_SCHEMA.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/DATABASE_SCHEMA.md) — MongoDB collection schemas
- [API_DOCUMENTATION.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/API_DOCUMENTATION.md) — API reference
- [DEVELOPMENT_ROADMAP.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/DEVELOPMENT_ROADMAP.md) — Implementation roadmap
- [REQUIREMENT_CHECKLIST.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/REQUIREMENT_CHECKLIST.md) — Assignment requirements checklist
- [FINAL_REPORT.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/FINAL_REPORT.md) — Audit and Phase 1 report

The root documentation folder is not a separate Git repository. The Client repository holds client-side files and links to the central documentation in the Server repository.

## Final Architecture Decisions

- **Authentication**: Better Auth with database-backed sessions (referenced by an HttpOnly cookie, verified against MongoDB per request). Roles: `buyer`, `seller`, `admin`; server-controlled, default `buyer`, seller only after admin approval. Role is never selectable during registration.
- **Payment**: SSLCOMMERZ Hosted Payment Page, currency BDT, sandbox first and production later; server-side validation only (browser callbacks are never trusted as confirmation).
- **AI**: OpenAI API called only from the Express backend. `OPENAI_API_KEY` and `OPENAI_MODEL` are server-only; no AI keys or AI calls exist in the client.
- **File Storage**: Private AWS S3 bucket. Paid files are never public; the client receives only short-lived presigned download URLs after server-side purchase/ownership verification.
- **Checkout**: One-page Checkout combining cart review, server-derived order summary, and payment initiation. Not implemented in Phase 1.

## Project Structure (Phase 1)

```text
client/
├── src/
│   ├── app/
│   │   ├── globals.css          # Tailwind CSS v4 + shadcn/ui theme tokens
│   │   ├── icon.svg             # PixelMart app icon
│   │   ├── layout.tsx           # Root layout: metadata, header/footer, providers
│   │   └── page.tsx             # Responsive PixelMart Phase 1 placeholder page
│   ├── components/
│   │   ├── infrastructure/
│   │   │   └── api-status.tsx   # Live GET /api/health connectivity probe
│   │   ├── layout/
│   │   │   ├── site-header.tsx  # Sticky responsive header + navigation
│   │   │   └── site-footer.tsx  # Responsive footer + documentation links
│   │   ├── motion/
│   │   │   └── fade-in.tsx      # Framer Motion scroll-reveal wrapper
│   │   ├── providers/
│   │   │   └── app-providers.tsx # Shared providers (MotionConfig reducedMotion)
│   │   └── ui/
│   │       └── button.tsx       # shadcn/ui Button component
│   └── lib/
│       ├── site.ts              # Site metadata, links, and apiBaseUrl
│       └── utils.ts             # shadcn/ui `cn` helper
├── .env.example                 # Public client env template (no secrets)
├── .gitignore
├── components.json              # shadcn/ui configuration
├── eslint.config.mjs            # ESLint (Next.js core-web-vitals + TypeScript)
├── next.config.ts
├── package.json
├── postcss.config.mjs           # Tailwind CSS PostCSS plugin
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js `>=20.19.0` and npm

### Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the Phase 1 placeholder page. The PixelMart server is expected at the URL configured in `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`); the Foundation checklist card calls `GET /api/health` from the browser and reports whether the API is reachable and its truthful database status (`connected`, `disconnected`, or `not_configured`). This is an infrastructure connectivity indicator only, not authentication UI.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js development server (webpack) |
| `npm run build` | Create an optimized production build |
| `npm start` | Start the production server after a build |
| `npm run lint` | Run ESLint |

> Scripts use `--webpack` for the dev/build commands. Next.js 16 defaults to Turbopack, which requires native SWC binaries; webpack allows the standard Next.js WASM SWC fallback on machines where native binaries are blocked by policy.

## Testing & QA

No frontend test framework is configured in this repository (adding one was evaluated and deferred to avoid destabilizing the app late in the project). Verification is:

- `npx tsc --noEmit` - type checking
- `npx eslint src` - linting
- `npm run build` - production build (all routes prerender)

Manual browser checklist: login/register/session persistence, explore search + filters + sorting + pagination, product details with reviews, cart quantity/remove, checkout redirect to the hosted gateway, payment result pages (authoritative backend status only), buyer order downloads, seller add/edit product with thumbnail/preview uploads, admin user/role/payment/application/review moderation.

## Deployment

Not deployed (no hosting access). Checklist:

1. Set `NEXT_PUBLIC_API_URL` to the deployed API origin (HTTPS) **before building** - Next.js inlines it at build time.
2. Add the deployed frontend origin to the backend `CLIENT_ORIGIN` allowlist.
3. Point backend `CLIENT_PAYMENT_SUCCESS_URL` / `FAILURE_URL` / `CANCEL_URL` at the deployed `/payment/*` pages.
4. `npm run build` then `npm start` on any Node host.

## Environment Variables

Copy `.env.example` to `.env.local` for local development. Never commit `.env.local` or any secrets.

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Public base URL of the PixelMart Express API (default `http://localhost:5000`; empty values fall back to the default and trailing slashes are removed). Only `NEXT_PUBLIC_*` values are exposed to the browser — never place secrets here. Next.js inlines this value at build time, so rebuild after changing it. |

Server secrets (SSLCOMMERZ store credentials, OpenAI API key, AWS S3 credentials, Better Auth secret, MongoDB URI) belong only in the Server repository environment and must never be added to the client.

## Scope and Remaining Work

Implemented: full authentication UI (Better Auth session), product discovery with search/filter/sort/pagination, product details with moderated reviews and AI recommendations, checkout + hosted SSLCOMMERZ redirect, payment result pages with authoritative status, buyer/seller/admin dashboards, seller product management (secure uploads through the backend), seller application flow, profile page.

Not implemented yet:

- Cart page UI (the backend cart exists; checkout reads it directly).
- Product thumbnail image upload (only the digital product file is uploaded).
- Frontend automated tests (no test framework is configured in this repository).
- Real gateway/S3/AI interactions depend on backend credentials (see the server README).

## Notes

- This repository contains only client-side files.
- Backend implementation belongs in [pixelmart-server](https://github.com/hridoycoders/pixelmart-server).
- No secrets, AWS keys, store passwords or AI keys exist in the client - only `NEXT_PUBLIC_API_URL`.
