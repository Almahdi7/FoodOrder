# Food Delivery Frontend

React single-page app for a food-delivery platform. Customers browse restaurants,
build a cart, check out with cash on delivery, and track orders. Restaurant
owners manage their restaurant profile, menu (categories and products), and
order statuses from an owner panel.

API contract: `docs/api-contract.md` in the backend repo
(`food-delivery-backend`). This app only talks to that API — there is no mock
API anymore.

## Roles

- **Guest** — browse home, restaurants, menus, and product details; cart is
  viewable but checkout requires an account.
- **Customer** — register/login, manage addresses, cart + checkout, view and
  cancel own orders.
- **Owner** — register/login, one restaurant per owner: settings, categories,
  products, and incoming order workflow.

## Tech stack

| Choice | Why |
| --- | --- |
| React 19 + TypeScript + Vite | Standard SPA tooling; fast HMR and typed builds |
| React Router 7 (`createBrowserRouter`) | Nested, role-guarded route tree |
| TanStack Query | Server-state caching, pagination, invalidation after mutations |
| Axios (`src/api/http.tsx`) | Shared client: base URL, JSON, JWT interceptor, global 401 handling |
| React Hook Form + Zod | Typed forms with schema validation and server-error mapping |
| Tailwind CSS 4 | Design tokens in `src/index.css`, utility styling, no CSS-in-JS |
| lucide-react | Consistent, accessible SVG icons |

## Prerequisites

- Node.js LTS (v20+)
- The backend repo (`food-delivery-backend`) running on port `4000` with a
  seeded database (`npm run seed` there — see its README)

## Setup

```powershell
git clone <repo-url>
cd food-delivery-frontend
npm install
copy .env.example .env     # then edit VITE_API_URL if needed
npm run dev
```

`.env.example` contains `VITE_API_URL=http://localhost:4000/api/v1`. Vite only
reads env files at startup — **restart `npm run dev` after changing `.env`**.

The app needs the backend running; if pages show data errors, check that the
backend is up on port 4000 and that `.env` exists.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server (default http://localhost:5173) |
| `npm run build` | `tsc -b` typecheck + production build to `dist/` |
| `npm run lint` | ESLint over the project |
| `npm run preview` | Serve the production build locally |
| `npm run format` | Prettier write over `src/` |

## Demo accounts

Created only after running `npm run seed` in the backend repo (dev data — never
seed a production database):

| Role | Email | Password |
| --- | --- | --- |
| Customer | `demo-customer@example.com` | `Demo12345` |
| Owner | `demo-owner1@example.com` | `Demo12345` |
| Owner | `demo-owner2@example.com` | `Demo12345` |
| Owner | `demo-owner3@example.com` | `Demo12345` |

Seeded restaurants have photos when `scripts/seed-images.ts` in the backend has
URLs filled in; `coverImage` is the wide banner and `logo`/`image` are thumbs.
Product and restaurant photos come from Unsplash (`images.unsplash.com`); see
the credit note in the footer.

## Route map

| Path | Who | What it shows |
| --- | --- | --- |
| `/` | Anyone | Home: hero, search, top restaurants |
| `/restaurants` | Anyone | Restaurant list with search/cuisine filters |
| `/restaurants/:id` | Anyone | Restaurant menu (categories + products) |
| `/products/:id` | Anyone | Product details, add to cart |
| `/cart` | Anyone | Cart contents and totals (display-only) |
| `/checkout` | Customer | Address picker, cash on delivery, place order |
| `/orders` | Customer | Own orders with status filter + pagination |
| `/orders/:id` | Customer | Order detail, progress, cancel while pending |
| `/addresses` | Customer | Saved delivery addresses |
| `/profile` | Any logged-in user | Name/phone profile form |
| `/login`, `/register` | Guest | Auth forms |
| `/owner` | Owner | Dashboard |
| `/owner/restaurant` | Owner | Restaurant settings (incl. `isOpen`, `logo`, `coverImage` via API) |
| `/owner/categories` | Owner | Category management |
| `/owner/products` | Owner | Product management |
| `/owner/orders` | Owner | Incoming orders + status transitions |
| `/ui-kit` | Dev only | Component showcase (`import.meta.env.DEV` only) |
| `*` | Anyone | 404 page |

## Architecture

```
src/
  api/            axios service modules (one per resource; owner* for owner endpoints)
  components/ui/  shared primitives: Button, Input, RemoteImage, Skeleton,
                  EmptyState, QuantityStepper, badges, ConfirmDialog, Toast
  features/       feature folders: auth, home, restaurants, cart, orders,
                  profile, owner — each may contain pages, hooks, services, routes
  layouts/        MainLayout (navbar, footer, skip link, <main id="main-content">)
  routes/         router assembly + ProtectedRoute role guards
  utils/          apiError, serverErrors, orderStatus, orderTransitions, cn,
                  tokenStorage, getErrorMessage
  types.ts        shared contract types (mirror of api-contract.md section 2)
```

- **HTTP client** (`src/api/http.tsx`): single axios instance with
  `VITE_API_URL` base, 10 s timeout, JWT attached from `localStorage`
  (`fd_token` via `tokenStorage`). A `401` response dispatches
  `auth:unauthorized`, which clears the session and redirects to `/login`.
  `axios` is imported only here and in `src/utils/apiError.ts`.
- **Auth** (`features/auth`): `AuthProvider`/`useAuth` hold the current user;
  `ProtectedRoute` guards groups by `allowedRoles` (`customer`, `owner`).
  The server enforces the same roles — client guards are UX only.
- **Data**: TanStack Query hooks per feature (`useRestaurants`, `useOrders`,
  `useOwner*` …). Mutations invalidate the relevant query keys. Order detail
  refetches every 15 s while the order is non-final.
- **Cart** (`features/cart`): client-only, single restaurant per cart,
  persisted in `localStorage` under `fd_cart_v2`. Prices are display-only —
  the server recalculates totals at checkout. Adding an item from a different
  restaurant opens a `ConfirmDialog` to start a new cart.
- **Errors**: server `error.details` map to form fields via
  `applyServerFieldErrors` (`src/utils/serverErrors.ts`); page-level failures
  show `ErrorMessage` with retry or inline `role="alert"` banners; toasts
  (`useToast`) confirm successes.
- **Design system**: tokens in `src/index.css` (`@theme`: primary tangerine,
  deep blue, cream; `--radius-card: 1rem`, shadows, feedback colors). Shared
  classes `.card`, `.btn*`, `.badge`, `.input`, `.label`, `.section-title`,
  `.page-title`, `.container-page`, `.card-hover`, `.display-title`. All
  transitions respect `prefers-reduced-motion`; focus rings use the primary
  color. Dev-only `/ui-kit` page previews every component.
- **Images**: `RemoteImage` renders `logo`/`image`/`coverImage` URLs with a
  reserved aspect ratio, lazy loading, and a utensils-icon fallback. Demo
  photos are Unsplash images — "Photos from Unsplash" credit is in the footer.

## Known limitations / ideas

- Cash on delivery only (`paymentMethod: 'cash'`).
- No image uploads — URLs only.
- One restaurant per owner.
- Cuisine filter options are built from the first 100 restaurants.
- Cart totals are estimates; final total is confirmed by the restaurant's
  current prices at order time.
- No real-time order updates (15 s polling on order detail).
- Ideas: online payments, image upload, order tracking map, reviews/ratings,
  admin role UI, restaurant cover image editing in the owner panel.
