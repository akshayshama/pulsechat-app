# PulseChat — Real-Time 1:1 Chat

> A production-style real-time private-messaging application. Direct (1:1) messaging only, built on the MERN stack with live Socket.io events, cookie-based JWT auth, presence, typing indicators, and read receipts — wrapped in a polished, dark-mode-ready interface.

<p align="center">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.io"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Zustand-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Zustand"/>
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion"/>
  <img src="https://img.shields.io/badge/JSON_Web_Tokens-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis"/>
  <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" alt="Cloudinary"/>
</p>

---

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB running on `localhost:27017` (or a cloud URI like MongoDB Atlas)
- Redis (optional — the server falls back to an in-memory store when Redis is unavailable)

### Setup

```bash
# 1. Install + configure the server
cd server
cp .env.example .env     # edit with your MongoDB URI and JWT secret
npm install
npm run seed             # creates demo users + seeded conversations
npm run dev              # starts the API on port 5000

# 2. In a new terminal, install + start the client
cd client
cp .env.example .env
npm install
npm run dev              # starts the app on port 5173
```

Open **http://localhost:5173** and log in with any seeded user.

The Vite dev server proxies `/api` and `/socket.io` to the Express server, so auth cookies and realtime events just work in dev with no extra configuration.

---

## Demo Users (after `npm run seed`)

| Email               | Phone        | Password    | Username | Notes                           |
| ------------------- | ------------ | ----------- | -------- | ------------------------------- |
| alice@example.com   | +1 555 0100  | password123 | alice    | seeded chats with bob & charlie |
| bob@example.com     | +1 555 0101  | password123 | bob      | seeded chats with alice & dana  |
| charlie@example.com | +1 555 0102  | password123 | charlie  | seeded chats with alice         |
| dana@example.com    | +1 555 0103  | password123 | dana     | seeded chats with bob           |

Open two browsers (e.g. alice + bob) to see real-time messaging, typing indicators, read receipts, and presence dots in action.

---

## Features

| Feature             | Implementation                                                                 |
| ------------------- | ------------------------------------------------------------------------------ |
| Auth                | JWT stored in an **httpOnly cookie** (`SameSite=lax` in dev), bcrypt password hashing |
| Identity fields     | Username, email, and phone number shown/matched in search and on profiles      |
| 1:1 conversations   | Private DMs only — start a chat from the sidebar's "New message" modal         |
| Real-time messaging | Socket.io events, persisted to MongoDB with paginated history                  |
| Read receipts       | Sent → Delivered → Read (double-tick states), synced live across clients       |
| Typing indicators   | Debounced "typing…" with animated dots, auto-clears after an idle timeout      |
| Presence            | Online/offline green dots via Redis TTL (in-memory Map fallback)               |
| Image sharing       | Upload with preview; stored on Cloudinary when configured, data-URI otherwise  |
| Sidebar             | Last-message preview, unread badge, live search over users                     |
| Date separators     | "Today" / "Yesterday" / date headers between messages                          |
| Profiles            | Edit display name, avatar, and bio                                             |
| Settings            | Light/dark theme toggle (persisted in localStorage) + logout                   |
| Micro-interactions  | Framer Motion: staggered lists, message pop-in, page transitions, typing dots  |
| Skeletons           | Shimmer placeholders (not spinners) for the sidebar and message list           |
| Responsive          | Collapsible mobile sidebar drawer                                              |

---

## Tech Stack

| Layer    | Technology                                                            | Role                                                       |
| -------- | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| Database | <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" height="22"/> | Document store for users, conversations & messages         |
| API      | <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" height="22"/> | REST endpoints + middleware                                |
| Realtime | <img src="https://img.shields.io/badge/Socket.io-010101?style=flat-square&logo=socketdotio&logoColor=white" height="22"/> | Live messaging, typing, presence & read-receipt events     |
| Runtime  | <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" height="22"/> | JavaScript runtime for the API                             |
| Frontend | <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black" height="22"/> | UI library                                                 |
| Build    | <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" height="22"/> | Frontend build tool & dev server                           |
| Styling  | <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" height="22"/> | Utility-first styling + dark mode                          |
| State    | <img src="https://img.shields.io/badge/Zustand-764ABC?style=flat-square&logo=redux&logoColor=white" height="22"/> | Client-side state management                               |
| Motion   | <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white" height="22"/> | Animations & micro-interactions                            |
| Auth     | <img src="https://img.shields.io/badge/JSON_Web_Tokens-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" height="22"/> | Stateless auth via httpOnly cookies                        |
| Cache    | <img src="https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white" height="22"/> | Presence cache (optional, in-memory fallback)              |
| Media    | <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white" height="22"/> | Image uploads (optional, data-URI fallback)                |

---

## Project Structure

```
pulsechat/
├── client/                     # React (Vite) frontend
│   ├── src/
│   │   ├── main.jsx            # Entry — theme init, Toaster, axios wiring
│   │   ├── App.jsx             # Routes + bootstrap (fetchMe, splash)
│   │   ├── index.css           # CSS variables + Tailwind base (light/dark)
│   │   ├── lib/                # axios, socket client, chat helpers, utils
│   │   ├── store/              # Zustand stores (auth, chat, socket, theme)
│   │   ├── hooks/useSocket.js  # Socket.io event bindings
│   │   ├── components/
│   │   │   ├── Auth/           # LoginForm, SignupForm
│   │   │   ├── Chat/           # ChatWindow, MessageBubble, MessageInput, …
│   │   │   ├── Sidebar/        # Sidebar, ConversationItem, NewChatModal
│   │   │   └── UI/             # Avatar, ThemeToggle, ProtectedRoute, Skeletons, Modal
│   │   └── pages/              # AuthPage, ChatPage, ProfilePage, SettingsPage
│   ├── e2e.mjs                 # End-to-end realtime test (node e2e.mjs)
│   ├── vite.config.js          # Proxy /api + /socket.io → :5000
│   └── .env.example
└── server/                     # Express + Socket.io backend
    ├── src/
    │   ├── index.js            # Express + Socket.io bootstrap
    │   ├── config/             # db (MongoDB), cloudinary
    │   ├── controllers/        # auth, conversations, messages, uploads
    │   ├── models/             # User, Conversation (1:1), Message
    │   ├── middleware/         # auth (JWT), error handler
    │   ├── routes/             # REST API routes
    │   ├── socket/             # Socket.io auth, presence, message/read/typing handlers
    │   └── lib/                # cache (Redis + fallback), token, socket, upload, chatEvents
    ├── seed.js                 # Demo data seeder
    └── .env.example
```

---

## Environment Variables

### Server (`server/.env`)

| Variable                  | Required | Description                                                          |
| ------------------------- | -------- | -------------------------------------------------------------------- |
| `PORT`                    | no       | API port (default `5000`)                                            |
| `NODE_ENV`                | no       | `development` / `production` (controls cookie `SameSite` + CORS)     |
| `MONGODB_URI`             | yes      | MongoDB connection string (local or Atlas)                           |
| `JWT_SECRET`              | yes      | Long random secret used to sign the JWT                              |
| `JWT_EXPIRES_IN`          | no       | Token lifetime (default `7d`)                                        |
| `CLIENT_URL`              | no       | Allowed CORS origin (not needed behind the Vite proxy)               |
| `REDIS_URL`               | optional | Redis URL for presence/cache — falls back to in-memory if omitted    |
| `CLOUDINARY_CLOUD_NAME`   | optional | Cloudinary uploads — falls back to data-URIs if omitted              |
| `CLOUDINARY_API_KEY`      | optional |                                                                      |
| `CLOUDINARY_API_SECRET`   | optional |                                                                      |

### Client (`client/.env`)

| Variable           | Description                                                        |
| ------------------ | ------------------------------------------------------------------ |
| `VITE_API_URL`     | API base URL — default `/api` (proxied to the server in dev)       |
| `VITE_SOCKET_URL`  | Socket.io URL — default `/` (proxied in dev)                       |

> Redis and Cloudinary are **optional**. Without Redis, presence uses an in-memory store (single-instance mode). Without Cloudinary, image uploads are stored as data-URIs in MongoDB. The app runs end-to-end with just MongoDB.

---

## Optional E2E Test

With the server and Vite dev server both running, verify the full realtime flow (cookie login, socket auth, presence, live messaging, read receipts, typing) from `client/`:

```bash
node e2e.mjs
```

---

## Deploying

The API runs on **Render** (Express + Socket.io need a persistent server — they don't fit Vercel serverless) and the client on **Vercel** (static Vite build).

### 1. MongoDB Atlas (database)

1. Sign up free at <https://www.mongodb.com/cloud/atlas> and create a **Free (M0)** cluster.
2. Under **Database Access**, create a database user (e.g. `pulsechat`) and note the password.
3. Under **Network Access**, add `0.0.0.0/0` (allow all) so Render can reach it.
4. Click **Connect → Drivers** and copy the connection string, e.g. `mongodb+srv://pulsechat:<password>@cluster0.xxxxx.mongodb.net/pulsechat`. Replace `<password>` with your user's password.

### 2. Server → Render

1. Push this repo to GitHub.
2. In Render, **New → Web Service**, pick the repo (root dir: `server`). It uses `server/render.yaml` if you import via **Blueprint**, otherwise set manually:
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/api/health`
3. Add env vars:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your Atlas string>`
   - `JWT_SECRET=<long random string>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app` (set after step 3, then redeploy)
   - `REDIS_URL` / `CLOUDINARY_*` left empty → in-memory + data-URI fallbacks
4. Deploy and note your API URL, e.g. `https://pulsechat-api.onrender.com`.

> The free Render instance spins down after ~15 min of inactivity; the first request after idle takes a few seconds to wake up.

### 3. Client → Vercel

1. In Vercel, **Add New → Project**, import the repo, set **Root Directory** to `client` (the included `vercel.json` handles the SPA build).
2. Add env vars:
   - `VITE_API_URL=https://<your-render-api-url>/api`
   - `VITE_SOCKET_URL=https://<your-render-api-url>`
3. Deploy — you get a URL like `https://pulsechat-abc.vercel.app`.
4. Back on Render, set `CLIENT_URL` to that Vercel URL and redeploy the API.

---

## Scripts

| Workspace | Script              | Purpose                                |
| --------- | ------------------- | -------------------------------------- |
| `server/` | `npm run dev`       | Start API with nodemon on port 5000    |
| `server/` | `npm start`         | Start API without watch                |
| `server/` | `npm run seed`      | Seed demo users + conversations        |
| `client/` | `npm run dev`       | Start Vite dev server on port 5173     |
| `client/` | `npm run build`     | Production build                       |
| `client/` | `npm run preview`   | Preview the production build           |
