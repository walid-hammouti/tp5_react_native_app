// API base URL resolution — mirrors tp4 frontend/src/api/client.js
// (`VITE_API_BASE_URL || 'http://localhost:3000/api'`), adapted to Expo env vars.
//
// Default: the deployed TP4 backend on Render, so the app works out of the
// box in Expo Go with no local server running.
// To use the local TP4 backend instead, create a `.env` file (see
// `.env.example`):
//   - Android emulator:  http://10.0.2.2:3000/api
//   - Physical phone:    http://<your-lan-ip>:3000/api
//   - iOS simulator:     http://localhost:3000/api
const DEFAULT_API_BASE_URL = 'https://tp4-full-stack-web-backend.onrender.com/api'

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

// Root origin of the same backend (used for the `/health` endpoint,
// which lives outside `/api` — see backend/src/app.js in TP4).
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')
