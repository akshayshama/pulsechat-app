# PulseChat — Real-Time Chat & Notification Application

A feature-rich real-time messaging app built with **Node.js, Express, Socket.io, MongoDB, Redis**, and a **React (Vite) + Tailwind CSS + Framer Motion** frontend.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running on `localhost:27017` (or a cloud URI)
- Redis running on `localhost:6379` (or a cloud URL)

### Setup

```bash
# 1. Clone and install backend dependencies
cd backend
cp .env.example .env   # edit with your MongoDB URI, Redis URL, JWT secret
npm install
npm run seed           # creates demo users: alice, bob, charlie (password: password123)
npm run dev            # starts on port 5000

# 2. In a new terminal, install and start frontend
cd frontend
cp .env.example .env
npm install
npm run dev            # starts on port 5173
```

Open **http://localhost:5173** and log in with any seeded user.

---

## Architecture

```
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│   Browser 1   │     │   Browser 2   │     │   Browser N   │
│  Socket.io    │     │  Socket.io    │     │  Socket.io    │
│  Client       │     │  Client       │     │  Client       │
└──────┬────────┘     └──────┬────────┘     └──────┬────────┘
       │                     │                     │
       │  WebSocket          │  WebSocket          │  WebSocket
       ▼                     ▼                     ▼
┌──────────────────────────────────────────────────────────┐
│                    Load Balancer                          │
│           (sticky sessions via IP hash)                   │
└───┬───────────────┬───────────────────┬──────────────────┘
    │               │                   │
    ▼               ▼                   ▼
┌─────────┐   ┌─────────┐        ┌─────────┐
│Instance │   │Instance │  ...   │Instance │
│    A    │   │    B    │        │    N    │
│:5001    │   │:5002    │        │:500N    │
└────┬────┘   └────┬────┘        └────┬────┘
     │             │                   │
     │     ┌───────┴───────┐           │
     │     │               │           │
     ▼     ▼               ▼           ▼
┌─────────────────────────────────────────────┐
│                  Redis                       │
│  ┌──────────────┐  ┌─────────────────────┐  │
│  │ Presence     │  │ Socket.io Adapter   │  │
│  │ (online:*    │  │ (pub/sub for        │  │
│  │  keys, TTL)  │  │  cross-instance     │  │
│  │              │  │  broadcast)         │  │
│  └──────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│                 MongoDB                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │  Users   │ │  Rooms   │ │ Messages │    │
│  └──────────┘ └──────────┘ └──────────┘    │
└─────────────────────────────────────────────┘
```

---

## Horizontal Scaling

### Approach

PulseChat is designed to scale horizontally by running multiple Node.js server instances behind a load balancer.

### Sticky Sessions

The Socket.io Redis adapter uses Redis **pub/sub** to broadcast events across all server instances. This means any event emitted on one instance (e.g., a new message) is automatically forwarded to all other instances via Redis, which then push it to their connected clients.

**Sticky sessions are required** because Socket.io's long-polling transport (fallback) and the initial handshake rely on the client communicating with the same server instance. The load balancer should route using `ip_hash` or a cookie-based stickiness method (e.g., `Set-Cookie: io`).

### How It Works

1. **Client A** connects to Instance 1 and sends a message.
2. Instance 1 saves the message to MongoDB, then emits `chat:new-message` to the room.
3. The Redis adapter on Instance 1 publishes `chat:new-message` to a Redis channel.
4. Instance 2's Redis adapter **subscribes** to that channel and receives the event.
5. Instance 2 emits `chat:new-message` to **Client B** (who is connected to Instance 2).
6. Both clients receive the message in real time.

### Message Ordering & Delivery Guarantees

- **MongoDB is the source of truth** for all messages. Each message has a `createdAt` timestamp (with a default index on `room + createdAt`).
- Messages are **persisted first** (via `Message.create()`), then broadcast via Socket.io. If a client is offline, they receive missed messages on reconnect by fetching from the `/api/messages/:roomId` REST endpoint with pagination.
- The `chat:new-message` Socket.io event is fire-and-forget (eventual delivery). The callback on `chat:send-message` confirms MongoDB persistence.
- **Ordering** is guaranteed by the `createdAt` field. When loading history, messages are sorted by `createdAt` ascending. Real-time messages are appended in arrival order, which closely matches server processing order.
- **Reconnect resilience**: When a client reconnects, `useSocket` hook automatically re-establishes the connection (Socket.io's built-in reconnection with exponential backoff). The client can call `fetchMessages` for the active room to get any missed messages.

### Instance Count Considerations

- Each instance is stateless except for in-memory Socket.io connections.
- Redis handles both presence tracking and Socket.io event broadcasting.
- MongoDB handles all data persistence.
- There is no hard limit on instance count — scale up/down based on concurrent connection load.

---

## Features

| Feature              | Implementation                                                                    |
| -------------------- | --------------------------------------------------------------------------------- |
| Auth                 | JWT-based signup/login with bcrypt password hashing                               |
| Rooms                | 1:1 direct and group chat rooms, create/join via UI                               |
| Real-time messaging  | Socket.io with MongoDB persistence, paginated history                             |
| Read receipts        | Sent → Delivered (single/double check) → Read (blue check), updated in real time  |
| Typing indicators    | Debounced "X is typing..." with animated dots, auto-clears after 1.5s idle        |
| Online presence      | Green dot for online users via Redis TTL keys, handled on socket disconnect       |
| In-app notifications | Toast notifications (top-right) for messages received outside active chat window  |
| Dark/Light mode      | Toggle persisted via class on `<html>`, Framer Motion animated icon               |
| Animations           | Framer Motion: message slide-in, typing dots, sidebar crossfade, toast, pulse     |
| Responsive           | Mobile-friendly sidebar toggle, responsive layout                                 |
| Reconnect resilience | Socket.io auto-reconnection, missed messages fetched from REST API on reconnect   |

---

## Project Structure

```
pulsechat/
├── backend/
│   ├── src/
│   │   ├── index.js            # Express + Socket.io server entry
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── models/             # Mongoose schemas (User, Room, Message)
│   │   ├── middleware/auth.js  # JWT verification middleware
│   │   ├── routes/             # REST API routes (auth, rooms, messages)
│   │   ├── socket/             # Socket.io event handlers
│   │   │   ├── index.js        # Socket auth middleware + setup
│   │   │   ├── chatHandler.js  # Message send, read receipts, typing
│   │   │   └── presenceHandler.js # Online/offline via Redis
│   │   └── utils/redis.js     # Redis pub/sub client setup
│   ├── seed.js                # Demo data seeder
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.jsx           # React entry
│   │   ├── App.jsx            # Routes + init
│   │   ├── index.css          # Tailwind base styles
│   │   ├── store/             # Zustand stores (auth, chat, socket)
│   │   ├── components/        # UI components
│   │   │   ├── Auth/          # LoginForm, SignupForm
│   │   │   ├── Chat/          # ChatWindow, MessageBubble, etc.
│   │   │   ├── Sidebar/       # Sidebar, RoomItem, CreateRoomModal
│   │   │   ├── Notifications/ # Toast container + item
│   │   │   └── UI/            # ThemeToggle, ProtectedRoute
│   │   ├── hooks/useSocket.js # Socket event bindings
│   │   └── pages/             # AuthPage, ChatPage
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Demo Users (after `npm run seed`)

| Email               | Password    | Username  |
| ------------------- | ----------- | --------- |
| alice@example.com   | password123 | alice     |
| bob@example.com     | password123 | bob       |
| charlie@example.com | password123 | charlie   |

The seed script creates a direct chat (Alice ↔ Bob) and a group chat "General Chat" (Alice, Bob, Charlie) with sample messages.

---

## Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pulsechat
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```
