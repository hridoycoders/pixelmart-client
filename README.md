# PixelMart Client

Frontend repository for the PixelMart digital product marketplace.

## Technology Stack
- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion
- **State Management**: React Query, SWR

## Architecture Documentation

The six central architecture documents are maintained in the **Server repository** under [`docs/`](https://github.com/hridoycoders/pixelmart-server/tree/master/docs):

- [PROJECT_ARCHITECTURE.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/PROJECT_ARCHITECTURE.md) — Full system architecture
- [DATABASE_SCHEMA.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/DATABASE_SCHEMA.md) — MongoDB collection schemas
- [API_DOCUMENTATION.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/API_DOCUMENTATION.md) — API reference
- [DEVELOPMENT_ROADMAP.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/DEVELOPMENT_ROADMAP.md) — Implementation roadmap
- [REQUIREMENT_CHECKLIST.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/REQUIREMENT_CHECKLIST.md) — Assignment requirements
- [FINAL_REPORT.md](https://github.com/hridoycoders/pixelmart-server/blob/master/docs/FINAL_REPORT.md) — Consistency audit report

The root documentation folder is not a separate Git repository. The Client repository holds only client-related files and links to the central documentation in the Server repository.

## Repository Responsibilities
- Next.js App Router frontend implementation (planned; not yet implemented)
- Authentication UI using Better Auth with HttpOnly cookies and server-side role enforcement
- Product browsing, searching, filtering, sorting, pagination
- Shopping cart and checkout flow (buyer pays `subtotal` only; 10% platform commission is deducted from seller share, never added to buyer total)
- Product detail page and verified-purchase digital download access
- Buyer dashboard and order history
- Product reviews with verified-purchase checks and `moderationStatus` visibility
- Role-based UI for Buyer, Seller (approved), and Admin
- AI-powered product recommendations from the Express backend

## Getting Started
Application code is not yet implemented. Phase 1 setup will initialize the Next.js project here.

## Notes
- This repository contains only client-side files; no application source code has been written yet.
- Backend implementation belongs in [pixelmart-server](https://github.com/hridoycoders/pixelmart-server).
- See the architecture documentation links above for full system design and API contracts.
- Payment gateway is finalized as SSLCOMMERZ (BDT, Hosted Payment Page, sandbox first); AI provider, storage provider, checkout flow, Better Auth session storage, and later production SSLCOMMERZ live credentials remain pending decisions documented in `FINAL_REPORT.md`.
