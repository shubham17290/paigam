# Paigam

[![Tests](https://github.com/shubham17290/paigam/actions/workflows/ci.yml/badge.svg)](https://github.com/shubham17290/paigam/actions/workflows/ci.yml)
[![License: ISC](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-4.4%2B-green.svg)](https://www.mongodb.com)
[![Live Demo](https://img.shields.io/badge/demo-paigam-blue.svg)](https://paigam-eight.vercel.app/chats)

**Paigam** is a full-stack, WhatsApp-style chat application built with Node.js, Express, MongoDB and EJS. It supports full CRUD, search, likes and a dark/light theme — and serves both a server-rendered browser UI and a JSON API from the same routes, covered by 17 automated API tests.

🌐 **Live demo:** https://paigam-eight.vercel.app/chats

Built as **Phase 09 — MongoDB with Express** of the Apna College Full Stack Web Development course.

## Overview

Messages have a **sender**, a **receiver**, a **message body**, **timestamps** and a **like counter**. You can browse all messages, search them, add new ones, edit the message text, like a message and delete it — all persisted in MongoDB through Mongoose.

The same route set serves two interfaces:

1. **Browser UI** — server-rendered EJS pages with a WhatsApp-inspired theme.
2. **JSON API** — the same endpoints return structured JSON when the request asks for it (`Accept: application/json` or a JSON `Content-Type`).

## Features

- **Chat CRUD** — list, create, edit (message text only) and delete messages, with a delete-confirmation dialog
- **Likes** — ❤️ button with a live like count (`POST /chats/:id/like`)
- **Search** — `/chats?q=...` matches sender, receiver and message, case-insensitively; regex-special characters in the query are escaped
- **Timestamps** — `created_at` / `updated_at`, shown as relative time ("just now", "2 min ago", "Yesterday") with the exact time on hover
- **Forms with feedback** — live `0 / 1000` character counter, server-side validation with friendly errors, empty states for no chats / no search results
- **Consistent errors** — JSON `400`/`404`/`500` for API clients, a styled 404 page for browsers
- **Security headers** — Helmet with a custom Content-Security-Policy (same-origin assets only)
- **Request logging** — Morgan (`dev` format), silenced under tests
- **Theming** — dark/light following the system preference, fully responsive
- **Sample data** — `npm run seed` inserts seven sample chats
- **Tests** — 17 automated API tests covering every route and error path

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Runtime | Node.js 22+ | JavaScript server runtime |
| Backend | Express 5 | HTTP server, routing, middleware |
| Database | MongoDB + Mongoose 9 | Persistence, schema, validation |
| Views | EJS | Server-side HTML rendering |
| Forms | `method-override` | PUT/DELETE from HTML forms via `?_method=` |
| Security | Helmet | Secure HTTP headers + Content-Security-Policy |
| Logging | Morgan | HTTP request logging |
| Testing | `node:test` + Supertest | Automated API test suite |

## Architecture

```text
Browser / API client
        │
        ▼
   Express app (src/app.js)
        ├── Helmet           → security headers + CSP
        ├── Morgan           → request logging
        ├── express.json()   → JSON body parsing
        ├── urlencoded()     → form body parsing
        ├── method-override  → ?_method=PUT / DELETE from forms
        └── express.static() → /css, /js assets
        │
        ▼
   Routes (src/routes/chat.routes.js)
        │
        ▼
   Controllers (src/controllers/chat.controller.js)
        │
        ▼
   Model (src/models/chat.model.js)  ──►  MongoDB
        │
        ▼
   EJS view (HTML)  or  JSON response
```

## Getting Started

**Prerequisites:** Node.js 22+ and a running MongoDB instance (local `mongod`, Docker, or a MongoDB Atlas cluster).

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional — defaults work for local MongoDB)
cp .env.example .env
#    Windows (PowerShell):  Copy-Item .env.example .env

# 3. (Optional) Load sample chats
npm run seed

# 4. Start the server
npm start
```

Then open **http://localhost:8080/chats**.

> ⚠️ `npm run seed` deletes any existing chats before inserting the seven sample messages.

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `8080` | Server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/whatsapp` | MongoDB connection string |
| `TEST_MONGO_URI` | `mongodb://127.0.0.1:27017/whatsapp_test` | Test-only database (optional override) |

## API Endpoints

| Method | Route | Description |
| --- | --- | --- |
| GET | `/` | Health check — responds `working root` |
| GET | `/chats` | List chats (HTML), or JSON with `Accept: application/json`; supports `?q=` search |
| GET | `/chats/new` | New-message form |
| POST | `/chats/new` | Create from form → redirect to `/chats` (400 + re-rendered form when invalid) |
| POST | `/chats` | Create from JSON body → `201` |
| GET | `/chats/:id` | Get one chat as JSON (404 if missing, 400 if the id is invalid) |
| GET | `/chats/:id/edit` | Edit form, pre-filled (From/To read-only) |
| PUT | `/chats/:id` | Update (JSON, or form via `?_method=PUT`); refreshes `updated_at` |
| DELETE | `/chats/:id` | Delete (JSON, or form via `?_method=DELETE`) |
| POST | `/chats/:id/like` | Add a ❤️ like — JSON response, or form redirect back to `/chats` |

```bash
curl -X POST http://localhost:8080/chats \
  -H "Content-Type: application/json" \
  -d '{"from":"rahul","to":"priya","message":"hi there!"}'
```

Successful JSON responses use the shape `{ "success": true, "data": { ... } }` (list responses also include `count`); errors always use `{ "success": false, "message": "..." }`.

### Data Model

Defined in `src/models/chat.model.js`:

| Field | Type | Rules |
| --- | --- | --- |
| `_id` | ObjectId | Generated automatically by Mongoose |
| `from` | String | Required, trimmed — the sender |
| `to` | String | Required, trimmed — the receiver |
| `message` | String | Required, trimmed, max 1000 characters |
| `created_at` | Date | Defaults to `Date.now()` |
| `updated_at` | Date | Defaults to `Date.now()`; refreshed on every edit |
| `likes` | Number | Defaults to `0`, minimum `0` |

### Validation & Error Handling

Validation is enforced server-side (HTML `required`/`maxlength` attributes are only a convenience): missing fields or an over-long message return `400` (JSON error, or the form re-rendered with a friendly message); malformed JSON returns `400`; an invalid ObjectId returns `400`; a missing chat or unknown route returns `404` (JSON for API clients, styled page for browsers); unexpected failures return `500` with details logged server-side. Express 5 forwards rejected async handlers to the central error middleware, so routes need no try/catch boilerplate.

## Project Structure

```text
├── server.js                    # Entry point: connect DB + listen
├── package.json                 # Scripts and dependencies
├── .env.example                 # Environment variable template
├── vercel.json                  # Vercel function config
├── scripts/
│   └── seed.js                  # Inserts sample chats (npm run seed)
├── src/
│   ├── app.js                   # Express setup, middleware, route mounting
│   ├── config/db.js             # MongoDB connection (MONGO_URI)
│   ├── routes/chat.routes.js    # All /chats route definitions
│   ├── controllers/             # Request handlers (CRUD + search + likes)
│   ├── models/chat.model.js     # Chat schema (from, to, message, timestamps, likes)
│   ├── middleware/errorHandler.js
│   ├── views/                   # EJS templates (index, new, edit, 404)
│   └── public/                  # CSS theme + client JS (counter, delete confirm)
└── tests/
    └── chat.api.test.js         # Automated API test suite (npm test)
```

## Testing

```bash
npm test
```

Runs the 17-test API suite (`node --test` + Supertest) covering the health check and security headers, 404 handling, empty states, create via JSON and form, validation and malformed-JSON errors, get/search, relative time and like/delete wiring, edit/update flows and error paths, likes, and deletes.

> Requires MongoDB to be running. The suite uses the **`whatsapp_test`** database and drops it afterwards — real data is never touched. Override with `TEST_MONGO_URI` if needed. CI runs the same suite against a MongoDB service container on every push and pull request.

## Deployment

The live demo runs on **Vercel** (see `vercel.json`) against a MongoDB Atlas cluster:

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), create a DB user, and allow network access for your deployment platform.
2. Deploy this repository on Vercel (or any Node host) with start command `npm start`.
3. Set `MONGO_URI` to your Atlas connection string; set `PORT` only if your platform doesn't provide one.

## Known Limitations

- No authentication — anyone who can reach the app can edit or delete chats.
- Likes are not tied to users; the counter only increments.
- No pagination — the list renders every matching chat.
- No real-time updates (no WebSocket layer); refresh to see new messages.
- Editing is limited to the message text by design; From/To are read-only.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup and the pull-request process, and please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For security issues, see [SECURITY.md](SECURITY.md).

## Credits

Built as part of the **Apna College Full Stack Web Development** course, Phase 09 — MongoDB with Express.

## License

[ISC](LICENSE) © Shubham Maurya
