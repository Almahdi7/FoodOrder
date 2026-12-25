# 10-Minute Demo Script

A guided tour of the food-delivery app for a tutor. Keep two browser windows
(or one normal + one private) ready: one stays logged in as the customer, the
other as the owner.

## Setup checklist (before the demo)

- [ ] Backend running: `cd food-delivery-backend && npm run start` (port 4000)
- [ ] Seed run at least once: `npm run seed` in the backend repo
- [ ] Frontend running: `cd food-delivery-frontend && npm run dev`
- [ ] Browser windows: **Window A** = customer (normal), **Window B** = owner
      (private/guest first, then log in as owner)
- [ ] Demo logins: customer `demo-customer@example.com`, owner
      `demo-owner1@example.com` — password `Demo12345` for both

## Scenes

### 1. Browse as a guest (Window A, ~1 min)

1. Open `http://localhost:5173/` — hero, search bar, "top restaurants".
2. Click **Restaurants** in the nav → list with cuisine filter and search.
3. Click **Burger House** → menu page with categories and product cards with
   photos; click a product → details page → **Add to cart** (toast confirms).

*Expected:* photos load from the seeded URLs; closed restaurant (Sushi Corner)
shows an Open/Closed badge.

### 2. Register and log in as a customer (~1 min)

1. Click the user menu → **Register** (or Log in with the demo customer).
2. Log in as `demo-customer@example.com` / `Demo12345`.

*Expected:* navbar shows the user menu (name, Profile, Addresses, My orders,
Log out) and a cart count badge.

### 3. Fill the cart and the single-restaurant switch (~1.5 min)

1. From Burger House add 2 items; open **Cart** (nav badge shows the count).
2. Go to Napoli Pizza, add a pizza → a **"Start a new cart?"** dialog appears
   naming both restaurants.
3. Click **Cancel** → cart unchanged; add again and click **Start new cart** →
   cart now holds only the pizza.
4. Return to Burger House items if you want a mixed demo — the dialog is the
   point.

### 4. Manage addresses (~1 min)

1. User menu → **Addresses** → **Add address** → fill label/city/street → save
   (toast confirms). The demo customer already has Home and Work seeded.

### 5. Checkout and the order page (~1.5 min)

1. Cart → **Proceed to checkout**.
2. Pick a saved address card, leave notes optional, **Place order** (button
   disables while pending).
3. Lands on `/orders/:id` with a success banner and a progress tracker at
   **pending**.

*Expected:* order shows restaurant name, items with `priceAtOrder`, delivery
snapshot, total — all computed by the server.

### 6. Owner processes the order (~2.5 min)

1. Window B: log in as `demo-owner1@example.com` / `Demo12345`.
2. Sidebar → **Orders** → open the new order → click status buttons in order:
   **Confirmed → Preparing → Out for delivery → Delivered** (each is one click;
   cancel asks for confirmation).

### 7. Customer page updates by itself (~0.5 min)

1. Back in Window A on the order page — it refetches every 15 s; the progress
   tracker advances without a reload. (Mention polling; no websockets.)

### 8. Owner menu, categories, restaurant settings (~1.5 min)

1. **Products** → add/edit a product (price, availability toggle).
2. **Categories** → create/rename a category.
3. **Restaurant** → toggle **Open/Closed**, edit details; show that closing it
   blocks new orders (scene 9).

### 9. Error cases (~1 min)

- **Closed restaurant:** owner sets Sushi Corner (or Burger House) to closed →
  customer checkout for it returns a server error banner; cart is kept.
- **Unavailable product:** mark a product unavailable in owner panel → ordering
  it fails with a 400 and the message shows under the order attempt.
- **Cancel:** customer cancels a `pending` order via **Cancel order** +
  ConfirmDialog; a second cancel is rejected.

## Talking points

- **Contract-first:** `docs/api-contract.md` in the backend repo is the single
  source of truth; `src/types.ts` mirrors its shared types.
- **Role guards on both sides:** `ProtectedRoute` hides routes by role, and the
  NestJS API enforces the same roles/ownership — the UI guard is not security.
- **Server-side pricing & snapshots:** checkout sends only
  `{productId, quantity}` — never prices; orders snapshot `productName`,
  `priceAtOrder`, `customerName`, `deliveryAddress` so history survives menu
  and address edits.
- **Single-restaurant cart** with `fd_cart_v2` localStorage persistence and a
  ConfirmDialog switch prompt.
- **Tests:** backend `npm run smoke` exercises the whole contract (auth,
  restaurants, menu, addresses, orders, transitions, snapshots — currently
  99 checks); frontend verified with `npm run lint` + `npm run build`.

## Reset procedure

Re-run the backend seed to restore demo data:

```powershell
cd food-delivery-backend
npm run seed        # or npm run seed:reset to only wipe demo data
```

This removes and recreates only the demo users/restaurants/orders — safe for
dev, never run against production.
