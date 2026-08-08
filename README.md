# PulseChat — Real-Time 1:1 Chat

A full-stack real-time private-messaging app built on the **MERN stack** with **Socket.io** for live messaging, **JWT auth via httpOnly cookies**, and a modern **React (Vite) + Tailwind CSS + Framer Motion** UI.

![stack](https://img.shields.io/badge/stack-MERN-blue) ![realtime](https://img.shields.io/badge/realtime-Socket.io-green)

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

| Email               | Password    | Username | Notes                               |
| ------------------- | ----------- | -------- | ----------------------------------- |
| alice@example.com   | password123 | alice    | seeded chats with bob & charlie     |
| bob@example.com     | password123 | bob      | seeded chats with alice & dana      |
| charlie@example.com | password123 | charlie  | seeded chats with alice             |
| dana@example.com    | password123 | dana     | seeded chats with bob               |

Open two browsers (e.g. alice + bob) to see real-time messaging, typing indicators, read receipts, and presence dots in action.

---

## Features

| Feature             | Implementation                                                                 |
| ------------------- | ------------------------------------------------------------------------------ |
| Auth                | JWT stored in an **httpOnly cookie** (`SameSite=lax` in dev), bcrypt password hashing |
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

## Scripts

| Workspace | Script              | Purpose                                |
| --------- | ------------------- | -------------------------------------- |
| `server/` | `npm run dev`       | Start API with nodemon on port 5000    |
| `server/` | `npm start`         | Start API without watch                |
| `server/` | `npm run seed`      | Seed demo users + conversations        |
| `client/` | `npm run dev`       | Start Vite dev server on port 5173     |
| `client/` | `npm run build`     | Production build                       |
| `client/` | `npm run preview`   | Preview the production build           |
