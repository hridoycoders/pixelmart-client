# PixelMart Client

Frontend repository for the PixelMart digital product marketplace.

## Technology Stack
- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion
- **State Management**: React Query, SWR

## Architecture Documentation
The complete project architecture is documented in the root repository:
- `PROJECT_ARCHITECTURE.md` - Full system architecture
- `DATABASE_SCHEMA.md` - MongoDB collection schemas
- `API_DOCUMENTATION.md` - RESTful API reference (39+ endpoints)
- `DEVELOPMENT_ROADMAP.md` - 7-phase implementation roadmap
- `REQUIREMENT_CHECKLIST.md` - All original assignment requirements

## Repository Responsibilities
- Next.js App Router frontend implementation
- User authentication via Better Auth with JWT HttpOnly cookies
- Product browsing, searching, filtering, sorting, pagination
- Shopping cart and checkout flow
- Product detail page and digital download handling
- Buyer dashboard and order history
- Product reviews and ratings
- AI-powered product recommendations
- Role-based UI (Buyer, Seller, Admin)

## Getting Started
```bash
npm install
npm run dev
```

## Notes
- This repository contains only the frontend/client-side implementation.
- Backend API and database schemas are documented in the root project.
- See root `PROJECT_ARCHITECTURE.md` for full system design.
- API specifications are in `API_DOCUMENTATION.md` at the project root.