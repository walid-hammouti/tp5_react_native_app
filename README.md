# TD-TP5 — React Native Mobile App: Full-Stack E-Commerce (Expo)

| | |
|---|---|
| **Student name** | **HAMMOUTI WALID** |
| **School** | Higher National School of Advanced Technologies (ENSTA) |
| **Program** | SS/IA — First Semester 2026 |
| **Module** | WAMD |
| **Lab** | TD-TP5: Build a full-stack E-Commerce mobile app with React Native (proposed by Dr. S. SENHADJI) |
| **Web version (TP4)** | https://github.com/walid-hammouti/tp4_full_stack_web |
| **Backend reused (TP4)** | https://tp4-full-stack-web-backend.onrender.com (`/api`) |
| **Web frontend (TP4)** | https://tp4-full-stack-web.vercel.app |

## 1. Application description

This project is the **mobile version of the E-Commerce application from Labs 2–4**.
Per the lab instructions, **no new backend and no new database were created**: the
mobile app reuses the exact same Node.js/Express REST API, JWT authentication and
MongoDB database as TP4 (`walid-hammouti/tp4_full_stack_web`):

```
React Native (Expo, this repo) ──► Axios ──► Express REST API (TP4) ──► Mongoose ──► MongoDB
```

- Products are **real data** read from MongoDB through the TP4 API (no mock/local data).
- Users can **register and log in** with the same JWT endpoints as the web app.
- Browsing is open to guests, but **adding to cart requires an account** — exactly
  like the web app: a guest who taps “Sign in to add” is prompted to sign in and the
  item is added automatically right after login. The cart tab is protected the same way.
- The cart is stored **per account on the device** (AsyncStorage), with the same
  rules as the web `CartContext` (stock caps, $75 free-shipping threshold, $4.99 fee).
- **Admins** (same `ADMIN_EMAIL` rule on the server) additionally get a **Manage**
  tab to create/edit/delete products through the protected API — the mobile
  equivalent of the web `/manage-products` page.
- **Loading states** (skeleton cards, spinners, pull-to-refresh) and **API error
  handling** (error banners with retry, form validation messages from the backend
  `errors` array) are implemented on every data screen. A `401` on a protected
  request clears the session and redirects to Login with a “session expired” notice.

## 2. Technologies used

| Tool / Technology | Purpose |
|---|---|
| React Native + Expo (SDK 58) | Mobile application development |
| React Native Web | Same codebase runnable in the browser (`npx expo start --web`, used for testing/screenshots) |
| Design system (Google Stitch structure + custom palette) | UI tokens in `src/theme.js`: blue-grey scale (`#263238` ink → `#F7F7F7` canvas) with teal accent `#00897B`/`#26A69A`, status colors; Outfit headlines/labels, AR One Sans body, Source Code Pro mono; 16px cards / 12px buttons & inputs / pill chips |
| Expo Router | File-based navigation (tabs + stack) |
| JavaScript | Application logic |
| Axios | HTTP requests from the app to the TP4 REST API |
| AsyncStorage | On-device persistence (auth token, per-account carts, pending guest item) |
| Context API (`AuthContext`, `CartContext`, `ToastContext`) | State management (mobile equivalent of the web Redux slices/contexts) |
| `@expo/vector-icons` (Ionicons) | Icons |
| Node.js / Express.js / MongoDB + Mongoose | **Reused TP4 backend** (see §4) |
| JWT (`jsonwebtoken`, server side) | Authentication — same tokens as the web app |
| Expo Go | Running the application on a smartphone, no build needed |
| Android Emulator / physical phone | Testing |
| Postman (TP4 collections) | API testing (backend unchanged) |
| Git / GitHub | Version control and submission |

## 3. Project structure

```
tp5_react_native_app/
├── src/
│   ├── app/                          # Expo Router routes (one file = one screen)
│   │   ├── _layout.js                # Root layout: providers + stack + session-expiry redirect
│   │   ├── (tabs)/
│   │   │   ├── _layout.js            # Bottom tabs: Shop / Cart / Manage (admin) / Account
│   │   │   ├── index.js              # Shop: hero, search, category pills, sort, product grid
│   │   │   ├── cart.js               # Protected cart + order summary + simulated checkout
│   │   │   ├── manage.js             # Admin only: add/edit/delete products
│   │   │   └── account.js            # Profile / sign-in / sign-out + API health diagnostic
│   │   ├── product/[id].js           # Product details + related products
│   │   ├── login.js                  # Sign in (resumes a guest's pending cart item)
│   │   └── register.js               # Create account (then sign in, like the web)
│   ├── api/
│   │   ├── client.js                 # Axios instance: base URL, JWT interceptor, 401 handling, apiError()
│   │   └── services.js               # Typed API calls (auth + products CRUD + /health)
│   ├── components/                   # Reusable UI: ProductCard, AddToCartButton, StockBadge,
│   │                                 # QuantityStepper, TextField, PrimaryButton, Banner,
│   │                                 # StateViews (empty/error), Skeletons
│   ├── context/                      # AuthContext, CartContext, ToastContext
│   ├── hooks/useAddToCart.js         # Guarded add-to-cart (guest prompt + resume after login)
│   ├── lib/                          # format.js (prices), pendingCart.js, validation.js, storage.js
│   ├── config.js                     # API base URL resolution (env var or deployed TP4 backend)
│   └── theme.js                      # Colour palette ported from the TP4 web design
├── assets/                           # Icon / splash images
├── screenshots/                      # 26 screenshots by topic: shop/ product/ auth/ cart/ account/ admin/ states/
├── .env.example                      # EXPO_PUBLIC_API_BASE_URL examples
└── app.json                          # Expo config (name, scheme, router plugin)
```

## 4. API used (reused TP4 backend — unchanged)

Base URL **by default**: `https://tp4-full-stack-web-backend.onrender.com/api`
(the deployed TP4 backend), so the app works immediately in Expo Go.
Every response uses the envelope `{ success, message, data, errors }`.

| Method | Endpoint | Access | Mobile usage |
|---|---|---|---|
| `GET` | `/health` | Public | “Check API connection” diagnostic (Account tab) |
| `GET` | `/api/products` | Public | Shop list, related products, admin catalog |
| `GET` | `/api/products/:id` | Public | Product details screen |
| `POST` | `/api/auth/register` | Public | Register screen `{ name, email, password }` → `201`, duplicate email → `409` |
| `POST` | `/api/auth/login` | Public | Login screen `{ email, password }` → `{ token, user }`, wrong credentials → `401` |
| `POST` | `/api/products` | **Admin JWT only** | Manage tab — create product |
| `PUT` | `/api/products/:id` | **Admin JWT only** | Manage tab — update product |
| `DELETE` | `/api/products/:id` | **Admin JWT only** | Manage tab — delete product |

JWT flow (identical to TP4 web): `login` returns `{ token, user }`; the token is
stored in AsyncStorage (`auth` key — same shape as the web `localStorage`) and the
Axios interceptor sends `Authorization: Bearer <token>` on every request. `401` on a
protected call clears the stored session and redirects to Login; a `401` from the
login form itself is shown as a form error instead.

**Not ported:** the optional Google OAuth button of the web app. It relies on the
browser Google Identity Services script and has no mobile equivalent in this lab;
email/password is the mobile auth path (the backend `/api/auth/oauth` endpoint is
unchanged and still used by the web frontend). Checkout is also **simulated
client-side** (order snapshot + cart clear), exactly like TP4, because the reused
backend exposes no orders endpoint.

## 5. Main features

1. **Product list** from MongoDB through the API — 2-column grid, remote product
   images with fallback placeholder, category + stock badges, prices.
2. **Search** (name/description), **category filter pills with counts**, and
   **sorting** (Featured, price ↑/↓, name A–Z, most in stock) — same rules as web.
3. **Product details** screen: image, stock state, quantity stepper capped by
   stock, description, perks, and related products from the same category.
4. **Authentication**: register + login with client validation mirroring the
   backend rules, show/hide password, persisted JWT session, session-expired redirect.
5. **Guest → cart flow**: guests browse freely; adding to cart prompts sign-in and
   the item is added automatically after login (30-minute pending item).
6. **Per-account cart**: quantities capped by stock, line totals, free-shipping
   progress ($75 threshold / $4.99 fee), clear cart, simulated checkout with an
   order confirmation — each user’s cart is separate and survives sign-out.
7. **Admin management** (role `admin` only): tab hidden for other users; create /
   edit / delete products with the same form validation as the backend; changes
   appear in the shop immediately.
8. **Loading & error handling everywhere**: skeleton cards on first load,
   pull-to-refresh, spinners on buttons, error banners with retry for network/API
   failures, empty states with clear-filters action, toasts for cart/order events.
9. **Account screen**: profile, role badge, cart shortcut, sign-out, and a live
   backend health check against the TP4 `/health` endpoint.

> **Admin demo account:** sign in with **`admin@gmail.com` / `adminadmin`**
> to reach the admin features (the **Manage** tab for creating/editing/deleting
> products, and the “Administrator” badge on the Account screen). The backend
> grants the `admin` role at registration when the registered email matches
> its `ADMIN_EMAIL` setting (`ADMIN_EMAIL=admin@gmail.com` in the TP4 backend
> `.env` / Render environment) — so register that email with the password
> `adminadmin` first if the account does not exist yet, then log in with it.

## 6. Instructions for running the application

**Prerequisites:** Node.js ≥ 18, npm, and the **Expo Go** app on a phone
(Android/iOS) *or* an Android emulator. No local backend is required for the
default setup (the app talks to the deployed TP4 backend).

```bash
npm install
npx expo start          # then scan the QR code with Expo Go (phone)
                        # or press `a` to open the Android emulator, `w` for web
```

### Using the local TP4 backend instead (optional)

Run the TP4 backend (unchanged) from the TP4 repo, then point the app at it via
`.env` (copy `.env.example`; restart Expo after changing it):

```bash
# in tp4_full_stack_web/backend:  cp .env.example .env  (set MONGODB_URI, JWT_SECRET)
npm install && npm run dev      # API on http://localhost:3000
```

| Target | `EXPO_PUBLIC_API_BASE_URL` |
|---|---|
| Android emulator | `http://10.0.2.2:3000/api` |
| Physical phone (Expo Go, same Wi-Fi) | `http://<your-lan-ip>:3000/api` (e.g. `http://192.168.1.20:3000/api`) |
| iOS simulator | `http://localhost:3000/api` |

### Useful scripts

```bash
npx expo start --android   # open on a connected emulator/device
npx expo export --platform android   # verify the JS bundle builds
npx expo-doctor            # diagnose config/dependency issues
```

> **Render free-tier note:** the deployed TP4 backend sleeps after ~15 min idle;
> the first request can take 30–60 s (cold start) — the app shows skeleton loaders
> meanwhile, and the HTTP timeout (60 s) accounts for it.

## 7. Testing performed

- **Backend contract**: the reused TP4 backend was run locally against an isolated
  MongoDB and exercised end-to-end (health, register incl. duplicate `409`, login
  incl. wrong-password `401`, admin role via `ADMIN_EMAIL`, create product `401`
  without token / `403` as non-admin / `400` with field errors, admin CRUD, `404`,
  invalid-id `400`, invalid-token `401`) — all checks passed.
- **Bundle**: `npx expo export --platform android` succeeds; `npx expo-doctor` 20/20.
- **Runtime-tested end-to-end** (web build at phone viewport against the local
  TP4 backend; see `screenshots/`): products load from the API, product
  information and images display correctly, selecting a product opens its details,
  navigation (tabs, stack, back) works, loading skeletons show while fetching,
  API errors are handled with retry, guest add-to-cart prompts sign-in and the
  item is resumed into the cart after login, checkout confirmation works, and the
  admin manage form creates products through the protected API. (The Android
  emulator available in the development environment segfaults on boot, so final
  on-device verification on a phone/AVD is left to the run instructions in §6 —
  the same codebase bundles and runs on Android via Expo Go.)

## 8. Screenshots

See the [`screenshots/`](screenshots/) folder: product list, product details,
cart, login, and admin management screens captured from the running app.
