# PixelMart Client

## Project Overview
PixelMart is a multi-vendor digital marketplace where independent creators sell templates, plugins, design assets, and more. The client is a Next.js 16.5.3 application with the App Router that provides the user interface for browsing products, managing orders, and seller dashboard functionality.

## Features
- **Product Browsing**: Explore featured, trending, and categorized products
- **Search & Filtering**: Search by title/tags, filter by category, price range, rating, and file type
- **Product Details**: View product information, images, description, specs, and reviews
- **Shopping Cart**: Add products to cart, proceed to checkout
- **Authentication**: Email/password and Google OAuth sign in/out
- **Order Management**: Buyer dashboard with order history, download links; Seller dashboard with sales overview, earnings, and product performance
- **Admin Panel**: User management, payment inspection, dashboard statistics
- **Payment Integration**: SSLCOMMERZ hosted payment page for BDT transactions
- **AI Recommendations**: AI-powered product discovery using OpenAI

## Tech Stack
- **Framework**: Next.js 16.5.3 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn-ui (Button, Input, Select, Table, etc.)
- **Icons**: lucide-react
- **State Management**: React useState/useEffect
- **HTTP Client**: Custom apiRequest wrapper with error handling
- **Authentication**: better-auth (email/password + Google OAuth)
- **Routing**: next/link for client-side navigation
- **Fonts**: Google Fonts (Manrope, Sora) loaded via preconnect

## Screenshots
*(Screenshots unavailable in this environment. The UI is responsive and adapts to mobile (375×812), tablet (768×1024), and desktop (1440×900) viewports.)*

## Live Client URL
**Not deployed.** The client project is configured for local development. To deploy, push to Vercel with the appropriate environment variables set.

## Local Setup

### Prerequisites
- Node.js >= 20.19.0
- npm or yarn

### Installation
```bash
npm install
```

### Environment Variables
Create `client/.env.local` (or set in your CI/CD system):

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Public base URL of the Express API (inlined at build time) | `http://localhost:5000` |

### Authentication & Google OAuth Setup
1. Obtain Google OAuth 2.0 Client ID from Google Cloud Console
2. Set `GOOGLE_CLIENT_ID` in the **server** `.env` file (not in client — it's server-only)
3. The client uses `window.location.origin` for OAuth callback URLs, which must match the `CLIENT_ORIGIN` configured on the server
4. Ensure `CLIENT_ORIGIN` in server `.env` includes the client domain (e.g., `https://your-frontend-domain.com`)

### API Configuration
The client communicates with the Express API at `NEXT_PUBLIC_API_URL`. All API calls go through the `apiRequest` wrapper (`client/src/lib/api.ts`) which handles:
- Error responses (401, 404, 500)
- API error message extraction
- Consistent error handling across all pages

Base API endpoints:
- `GET /api/health` — Health check
- `GET /api/categories` — Product categories
- `GET /api/products` — Product listings
- `GET /api/products/search` — Search & filtered products
- `GET /api/products/:id` — Product detail
- `POST /api/buyer/cart` — Add to cart
- `GET /api/buyer/orders` — Order history
- `GET /api/buyer/orders/:id` — Order details
- `GET /api/buyer/orders/:id/items/:productId/download` — Download link
- `POST /api/buyer/payments/initiate` — Payment initiation
- `GET /api/auth/*` — Better Auth sessions

### Build & Lint Commands
```bash
npm run build   # Next.js production build
npm run lint    # ESLint
```
- `npm run build` succeeded: all 25+ routes generated (home, dashboard, auth, products, cart, checkout, etc.)
- `npm run lint` shows 3 warnings (fixable; see client/src/app/dashboard/admin/page.tsx and client/src/app/layout.tsx)

### Folder Structure
```
client/
├── src/
│   ├── app/              # Next.js 16 App Router pages
│   │   ├── page.tsx      # Homepage
│   │   ├── explore\page.tsx  # Explore products
│   │   ├── products/[id]\page.tsx  # Product detail
│   │   ├── login\page.tsx    # Login/Register
│   │   ├── register\page.tsx # Registration
│   │   ├── dashboard\buyer\page.tsx  # Buyer dashboard
│   │   ├── dashboard\seller\page.tsx # Seller dashboard
│   │   ├── dashboard\admin\page.tsx  # Admin dashboard
│   │   ├── profile\page.tsx      # User profile
│   │   ├── auth\callback\page.tsx  # OAuth callback
│   │   ├── checkout\page.tsx   # Checkout page
│   │   ├── payment\success\page.tsx  # Payment success
│   │   ├── payment\failed\page.tsx   # Payment failure
│   │   ├── payment\cancelled\page.tsx  # Payment cancelled
│   │   ├── become-seller\page.tsx  # seller application
│   │   ├── about\page.tsx      # About page
│   │   ├── contact\page.tsx    # Contact page
│   │   ├── terms\page.tsx      # Terms page
│   │   ├── privacy\page.tsx    # Privacy page
│   │   └── not-found.tsx       # 404 page
│   ├── components/       # React UI components
│   │   ├── ui/           # shadcn-ui components (Button, Input, Select, Table, etc.)
│   │   ├── layout/       # Page shell, header, footer
│   │   ├── providers/    # Auth providers (better-auth, app-providers)
│   │   ├── motion/       # Fade-in transitions
│   │   ├── recommendations/  # AI recommendation section
│   │   ├── orders/       # Order status badges
│   │   └── ProductCard.tsx   # Product grid card
│   ├── lib/              # Utility functions
│   │   ├── api.ts        # API request wrapper
│   │   ├── site.ts       # siteConfig, apiBaseUrl
│   │   ├── format.ts     # BDT formatting, poisha conversion
│   │   ├── navigation.ts # dashboardPathForRole, safeRedirectTarget
│   │   └── auth-errors.ts  # OAuth error messages
│   ├── app-providers.tsx # Auth and theme providers
│   ├── components/       # Reusable UI components
│   └── globals.css       # Global Tailwind styles
├── package.json
├── tsconfig.json
├── next.config.ts        # Empty (no custom rewrites)
├── postcss.config.mjs
├── tailwind.config.mjs   # Tailwind CSS configuration
└── eslint.config.mjs     # ESLint configuration
```

### Deployment Instructions
1. **Vercel**: Push this repository to Vercel
2. **Environment Variables**: Set `NEXT_PUBLIC_API_URL` to the deployed API URL (e.g., `https://pixelmart-server-one.vercel.app`)
3. **Client Origin**: Ensure the deployed client domain is listed in `CLIENT_ORIGIN` on the server
4. **Build**: Vercel automatically runs `npm run build` on deployment
5. **No custom rewrites needed**: `next.config.ts` is empty; Next.js handles all routing

---
*Note: This is the frontend client only. The backend API server must be deployed separately (see server/README.md).*