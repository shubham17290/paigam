# 💬 Paigam — Mini Project Report

> **Paigam** (Hindi/Urdu for "message") — a WhatsApp-style chat application
> built with **Express 5, EJS, and MongoDB (Mongoose)**. Create, view, edit,
> like, search, and delete chat messages through a clean web UI — every change
> is persisted to MongoDB and reflected instantly on the main page.

🌐 **Live Demo:** https://paigam-eight.vercel.app/chats ·
📄 **Full Report:** [report.md](report.md)

Built as **Phase 09 — MongoDB with Express** of the Apna College Full Stack
Web Development course.

---

## 📌 Project at a Glance

| Item          | Details                                        |
| ------------- | ---------------------------------------------- |
| Project name  | Paigam — WhatsApp-style chat app                |
| Project type  | Mini full-stack web app (learning project)     |
| Course phase  | Phase 09 — MongoDB with Express                |
| Backend       | Node.js + Express 5                            |
| Database      | MongoDB via Mongoose 9                         |
| Frontend      | EJS server-rendered views + vanilla CSS/JS     |
| Testing       | 17 automated API tests (`node --test` + supertest) |
| Status        | ✅ Complete — all planned features shipped     |

---

## 🎯 Project Overview

This project is a small but complete CRUD application that mirrors the core
behaviour of a chat inbox. Messages have a **sender**, a **receiver**, a
**message body**, **timestamps**, and a **like counter**. Users can browse all
messages, search them, add new ones, edit the message text, like a message, and
delete it — all backed by MongoDB through Mongoose.

The app serves **two interfaces from the same routes**:

1. **A browser UI** — server-rendered EJS pages with a WhatsApp-inspired theme.
2. **A JSON API** — the same endpoints return structured JSON when the request
   asks for it (`Accept: application/json` or a JSON `Content-Type`).

## 🎓 Learning Objectives Demonstrated

- Connecting an Express server to MongoDB with Mongoose
- Designing a schema with required fields, trimming, length limits, and defaults
- Implementing full CRUD with RESTful routes and controllers
- Serving dynamic pages with EJS templates and passing data into views
- Handling HTML forms that can only send GET/POST using `method-override`
- Detecting JSON vs. browser requests and responding appropriately
- Centralised error handling for validation, cast, and malformed-JSON errors
- Securing responses with Helmet (including a Content-Security-Policy)
- Writing automated API tests against a throwaway test database
- Seeding a database with sample data via a standalone script

---

## ✨ Feature Report

| # | Feature | Status | Details |
| - | ------- | ------ | ------- |
| 1 | View all chats | ✅ | `/chats` — HTML page, or JSON with `Accept: application/json` |
| 2 | Add a message | ✅ | Form at `/chats/new` (`POST /chats/new`) or JSON `POST /chats` |
| 3 | Edit a message | ✅ | `/chats/:id/edit` → `PUT /chats/:id`; only the message text is editable |
| 4 | Delete a message | ✅ | Delete button with a confirmation dialog → `DELETE /chats/:id` |
| 5 | Like a message | ✅ | ❤️ button shows the live like count (`POST /chats/:id/like`) |
| 6 | Timestamps | ✅ | `created_at` + `updated_at`; `updated_at` refreshes on every edit |
| 7 | Relative time display | ✅ | "just now", "2 min ago", "3 hrs ago", "Yesterday", or a date — hover for the exact time |
| 8 | Search | ✅ | `/chats?q=...` searches sender, receiver, and message (case-insensitive) |
| 9 | Delete confirmation | ✅ | Browser `confirm()` dialog before a delete is submitted |
| 10 | Empty state | ✅ | Friendly message when there are no chats, or no search results |
| 11 | Character counter | ✅ | Live `0 / 1000` counter on both new and edit forms |
| 12 | Server-side validation | ✅ | Required fields + 1000-character message limit, with friendly form errors |
| 13 | Consistent error responses | ✅ | JSON 400/404/500 for APIs + a styled 404 page for browsers |
| 14 | Security headers | ✅ | Helmet with a custom Content-Security-Policy |
| 15 | Request logging | ✅ | Morgan (`dev` format), silenced under tests |
| 16 | Theming | ✅ | Dark/light theme following the system preference, fully responsive |
| 17 | Sample data seeding | ✅ | `npm run seed` inserts seven sample chats |
| 18 | Automated tests | ✅ | 17 API tests covering every route and error path |

---

## 🛠️ Tech Stack

| Layer      | Technology                        | Purpose |
| ---------- | --------------------------------- | ------- |
| Runtime    | Node.js 18+                       | JavaScript server runtime |
| Backend    | Express 5                         | HTTP server, routing, middleware |
| Database   | MongoDB + Mongoose 9              | Persistence, schema, validation |
| Views      | EJS                               | Server-side HTML rendering |
| Forms      | `method-override`                 | Enables PUT/DELETE from HTML forms via `?_method=` |
| Security   | Helmet                            | Secure HTTP headers + Content-Security-Policy |
| Logging    | Morgan                            | HTTP request logging |
| Testing    | `node:test` + Supertest           | Automated API test suite |

**Dependencies:** `ejs ^7.0.2`, `express ^5.3.0`, `helmet ^9.0.0`,
`method-override ^3.0.0`, `mongoose ^9.13.6`, `morgan ^1.12.1`
(dev: `supertest ^7.3.2`).

---

## 🏗️ Architecture

The app follows a classic layered Express structure:

```text
Browser / API client
        │
        ▼
   Express app (src/app.js)
        │
        ├── Helmet           → security headers + CSP
        ├── Morgan           → request logging
        ├── express.json()   → JSON body parsing
        ├── urlencoded()     → form body parsing
        ├── method-override  → ?_method=PUT / DELETE from forms
        ├── express.static() → /css, /js assets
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

**Request flow example — adding a message from the form:**

1. The user submits `POST /chats/new` with the form body.
2. `express.urlencoded()` parses the body.
3. `createChatFromForm` calls `Chat.create(...)`.
4. Mongoose validates the fields and writes the document to MongoDB.
5. On success the user is redirected to `/chats`; on a validation error the
   form is re-rendered with a 400 status and the entered values preserved.

---

## 📁 Project Structure

```text
├── server.js                          # Entry point: connect DB + start listening
├── package.json                       # Scripts and dependencies
├── .env.example                       # Environment variable template
├── scripts/
│   └── seed.js                        # Inserts sample chats (npm run seed)
├── src/
│   ├── app.js                         # Express setup, middleware, route mounting
│   ├── config/
│   │   └── db.js                      # MongoDB connection (MONGO_URI)
│   ├── routes/
│   │   └── chat.routes.js             # All /chats route definitions
│   ├── controllers/
│   │   └── chat.controller.js         # Request handlers (CRUD + search + likes)
│   ├── models/
│   │   └── chat.model.js              # Chat schema (from, to, message, timestamps, likes)
│   ├── middleware/
│   │   └── errorHandler.js            # 404 handler + central error handler
│   ├── views/
│   │   ├── index.ejs                  # Chat list, search, likes, edit/delete
│   │   ├── new.ejs                    # New-message form
│   │   ├── edit.ejs                   # Edit form (read-only From/To)
│   │   └── 404.ejs                    # Styled 404 page
│   └── public/
│       ├── css/
│       │   └── style.css              # WhatsApp-inspired responsive theme
│       └── js/
│           └── chat.js                # Character counter + delete confirmation
└── tests/
    └── chat.api.test.js               # Automated API test suite (npm test)
```

---

## 🗃️ Data Model

The `Chat` model is defined in `src/models/chat.model.js`:

| Field        | Type   | Rules |
| ------------ | ------ | ----- |
| `_id`        | ObjectId | Generated automatically by Mongoose |
| `from`       | String | Required, trimmed — the sender |
| `to`         | String | Required, trimmed — the receiver |
| `message`    | String | Required, trimmed, max 1000 characters |
| `created_at` | Date   | Defaults to `Date.now()` |
| `updated_at` | Date   | Defaults to `Date.now()`; refreshed on every edit |
| `likes`      | Number | Defaults to `0`, minimum `0`; incremented by the ❤️ button |

Example document:

```json
{
  "_id": "665f1c2ab8e4a91234567890",
  "from": "rahul",
  "to": "priya",
  "message": "did you complete the assignment?",
  "created_at": "2026-12-17T09:15:00.000Z",
  "updated_at": "2026-12-17T09:15:00.000Z",
  "likes": 3
}
```

---

## 🔌 API Endpoints

| Method | Route             | Description                                                        |
| ------ | ----------------- | ------------------------------------------------------------------ |
| GET    | `/`               | Health check — responds `working root`                             |
| GET    | `/chats`          | List chats (HTML), or JSON with `Accept: application/json`; supports `?q=` search |
| GET    | `/chats/new`      | New-message form                                                   |
| POST   | `/chats/new`      | Create from form → redirect to `/chats` (400 + re-rendered form when invalid) |
| POST   | `/chats`          | Create from JSON body → `201`                                      |
| GET    | `/chats/:id`      | Get one chat as JSON (404 if missing, 400 if the id is invalid)    |
| GET    | `/chats/:id/edit` | Edit form, pre-filled (From/To read-only)                          |
| PUT    | `/chats/:id`      | Update (JSON, or form via `?_method=PUT`); refreshes `updated_at`  |
| DELETE | `/chats/:id`      | Delete (JSON, or form via `?_method=DELETE`)                       |
| POST   | `/chats/:id/like` | Add a ❤️ like — JSON response, or form redirect back to `/chats`    |

### JSON request example

```bash
curl -X POST http://localhost:8080/chats \
  -H "Content-Type: application/json" \
  -d '{"from":"rahul","to":"priya","message":"hi there!"}'
```

### JSON response shape

```json
{
  "success": true,
  "data": { "from": "rahul", "to": "priya", "message": "hi there!", "likes": 0 }
}
```

List responses additionally include `count`. Error responses always use the
shape `{ "success": false, "message": "..." }`.

---

## 🖥️ UI Pages

| Page | Route | What it shows |
| ---- | ----- | ------------- |
| Chat list | `/chats` | Search bar, message cards, ❤️ like count, Edit/Delete buttons, relative timestamps, empty state |
| New chat | `/chats/new` | Form with From, To, Message + live character counter |
| Edit chat | `/chats/:id/edit` | Pre-filled form with read-only From/To and an editable message |
| Not found | any unknown route | Styled 404 page with a "Back to Chats" button |

The UI is fully responsive, follows the system dark/light preference, and uses
external CSS/JS files (required by the Helmet Content-Security-Policy, which
blocks inline scripts and handlers).

---

## ⚙️ Validation & Error Handling

All validation is enforced **server-side** (the `required`/`maxlength` HTML
attributes are only a convenience):

| Situation | Status | Response |
| --------- | ------ | -------- |
| Missing `from` / `to` / `message` | `400` | JSON error, or the form re-rendered with a friendly message |
| Message longer than 1000 characters | `400` | Same as above |
| Malformed JSON body | `400` | `Invalid JSON in request body` |
| Invalid MongoDB ObjectId | `400` | `Invalid <field>: <value>` (JSON) or 404 page (browser) |
| Chat not found | `404` | JSON error, or the styled 404 page with "Chat not found" |
| Unknown route | `404` | JSON for API clients, styled page for browsers |
| Unexpected server error | `500` | `Internal server error` (details logged to the console) |

Express 5 automatically forwards rejected async handlers to the central error
middleware, so no route needs its own try/catch boilerplate.

---

## 🔒 Security & Quality

- **Helmet** sets secure HTTP headers, including a Content-Security-Policy that
  only allows same-origin assets (plus `data:` images for the emoji favicon).
- **External JS** (`/js/chat.js`) is used for the character counter and delete
  confirmation because inline scripts are blocked by the CSP.
- **Search input is escaped** before being used in a MongoDB `$regex`, so regex
  special characters like `(` cannot crash the query.
- **Validation lives in the schema**, so it applies equally to form and JSON
  requests.
- **JSON vs. HTML detection** uses request headers (`Content-Type` / `Accept`),
  which also works for body-less requests such as DELETE.
- **Tests use a dedicated database** (`whatsapp_test`) that is dropped
  afterwards — real data is never touched.
- **Morgan logging is disabled** when `NODE_ENV=test` to keep test output clean.

---

## 🚀 Running Locally

**Prerequisites:** Node.js 18+ and a running MongoDB instance (local `mongod`,
Docker, or a MongoDB Atlas cluster).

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

Then open **http://localhost:8080/chats**

> ⚠️ `npm run seed` deletes any existing chats before inserting the seven
> sample messages.

### Environment Variables

| Variable    | Default                              | Description |
| ----------- | ------------------------------------ | ----------- |
| `PORT`      | `8080`                               | Server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/whatsapp` | MongoDB connection string |
| `TEST_MONGO_URI` | `mongodb://127.0.0.1:27017/whatsapp_test` | Test-only database (optional override) |

---

## 🧪 Testing

```bash
npm test
```

Runs the automated API suite (`node --test` + Supertest) — **17 tests** covering:

- Root health check and Helmet security headers
- JSON and styled-page 404 responses for unknown routes
- Empty state rendering
- Create via JSON (`201`, timestamps, `likes = 0`) and via form (redirect)
- Validation failures (empty fields, over-long message) and malformed JSON
- Get one chat, missing chat (`404`), and invalid id (`400`)
- New-message form rendering with the character counter and external JS
- Search filtering, including regex-special characters
- Relative time, like button, and delete-confirmation wiring on the main page
- Edit form pre-fill and read-only From/To fields
- Update via form (`updated_at` refreshes, `created_at` is preserved)
- Update error paths (invalid form, missing chat, invalid id)
- Likes via form and JSON, including missing/invalid ids
- Delete via form and JSON, including missing/invalid ids

> Requires MongoDB to be running. The suite uses the **`whatsapp_test`**
> database and drops it afterwards — your real data is never touched. Override
> the database with `TEST_MONGO_URI` if needed.

---

## 🌐 Deployment

**Live:** https://paigam-eight.vercel.app/chats (Vercel, serverless)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas),
   create a DB user, and allow network access (`0.0.0.0/0` for most PaaS
   deploys).
2. **Vercel (current production):** the repo is Git-connected, so every push
   to `main` deploys automatically. `vercel.json` treats `src/app.js` as the
   Express function and bundles `src/**` (views + static assets). Set the
   `MONGO_URI` environment variable in the Vercel project settings — without
   it the app falls back to `127.0.0.1` and fails. The MongoDB connection is
   cached/lazily opened per serverless invocation.
3. **Render/Railway (alternative):** deploy as a Web Service with start
   command `npm start` and the same `MONGO_URI` environment variable
   (`PORT` is provided by the platform).

---

## 🗺️ Roadmap & Status

- [x] Relative timestamps ("2 min ago")
- [x] Delete confirmation dialog
- [x] Search chats by sender / receiver / message
- [x] Empty state when there are no chats
- [x] Character counter on the message form
- [x] Read-only From/To in the edit form (only the message is editable)
- [x] Automated API tests
- [x] Likes on messages
- [x] Central error handling + styled 404 page
- [x] Helmet security headers and Morgan logging
- [x] Database seeding script

### Known Limitations

- No authentication — anyone who can reach the app can edit or delete chats.
- Likes are not tied to users; the counter only increments.
- No pagination — the list renders every matching chat.
- No real-time updates (no WebSocket layer); refresh to see new messages.
- Editing is limited to the message text by design; From/To are read-only.

---

## 📚 Key Learnings

This phase brought together everything from the earlier Express and MongoDB
phases into one coherent application:

1. **Mongoose schemas are the source of truth** for validation, defaults, and
   data shape.
2. **One route set can serve both HTML and JSON** by inspecting request
   headers — a small pattern with a big payoff.
3. **Express 5's async error forwarding** removes most try/catch noise; a
   single central error handler keeps responses consistent.
4. **CSP has real consequences** — inline handlers must move into external JS
   files to comply with Helmet's defaults.
5. **Tests are cheap insurance** — a throwaway database plus Supertest made it
   safe to iterate on every route.

---

## 🙏 Credits

Built as part of the **Apna College Full Stack Web Development** course,
Phase 09 — MongoDB with Express.

**Stack:** Node.js · Express 5 · MongoDB · Mongoose · EJS · Helmet · Morgan ·
method-override · Supertest
