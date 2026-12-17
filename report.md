# Paigam — Mini Project Report

## WhatsApp-Style Chat Application with Express, EJS and MongoDB

| Detail | Information |
| ------ | ----------- |
| **Project Name** | Paigam |
| **Type** | Mini Full-Stack Web Application |
| **Based On** | Phase 09 — MongoDB with Express (Apna College Full Stack Web Development Course) |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB Atlas (Mongoose 9) |
| **Frontend** | EJS server-rendered templates, CSS, vanilla JavaScript |
| **Live Demo** | https://paigam-eight.vercel.app/chats |
| **Repository** | https://github.com/shubham17290/paigam |
| **Submitted By** | Shubham |

---

## 1. Abstract

Paigam is a small but complete full-stack web application that mimics the core
experience of a chat inbox. Users can view all chat messages, search them,
add new messages, edit message text, like messages, and delete them. Every
operation is persisted in MongoDB through Mongoose models, and changes are
reflected immediately on the main page.

The same routes serve **two interfaces**: a browser UI rendered with EJS
templates (WhatsApp-inspired theme, dark/light mode), and a JSON API for
programmatic clients. The project demonstrates RESTful routing, schema-based
validation, form handling with method override, centralised error handling,
security headers with Helmet, request logging with Morgan, automated API
testing with Supertest, and deployment on Vercel serverless functions with a
MongoDB Atlas database.

## 2. Introduction

Chat applications are a fundamental part of modern web development. This
project was built to combine the concepts learned in the Express and MongoDB
phases of the course into one coherent, deployable application. Instead of a
plain CRUD exercise, the project was polished into a realistic product:
search, likes, relative timestamps, delete confirmation, a styled 404 page,
security headers, automated tests, and a live deployment.

### 2.1 Problem Statement

While learning server-side rendering and databases, there is a need for a
single project that demonstrates:

- How an Express server connects to MongoDB and performs CRUD operations
- How HTML forms (which only support GET/POST) can trigger PUT/DELETE requests
- How one route set can serve both server-rendered pages and a JSON API
- How validation, error handling, and security middleware are structured in a
  real application
- How the application is tested automatically and deployed to the cloud

### 2.2 Objectives

1. Build a chat application with full CRUD operations backed by MongoDB.
2. Design a Mongoose schema with validation, defaults, and timestamps.
3. Serve both an EJS web UI and a JSON API from the same routes.
4. Handle HTML form method override for PUT and DELETE requests.
5. Implement consistent validation and error responses (400/404/500).
6. Add product-quality features: search, likes, relative time, delete
   confirmation, empty states, and a character counter.
7. Secure the app with Helmet (including a Content-Security-Policy) and log
   requests with Morgan.
8. Write automated API tests against an isolated test database.
9. Deploy the application on Vercel using MongoDB Atlas, with secrets kept
   only in environment variables.

## 3. Scope

**In scope:** chat CRUD, search, likes, timestamps, form + JSON interfaces,
validation, error handling, automated tests, cloud deployment.

**Out of scope (current version):** user accounts/authentication, real-time
messaging over WebSockets, media/file attachments, and per-user likes.

## 4. System Requirements

### 4.1 Functional Requirements

| ID | Requirement |
| -- | ----------- |
| FR-1 | User can list all chats, sorted by creation time, optionally searched by sender, receiver, or message text |
| FR-2 | User can add a new chat message through a form or the JSON API |
| FR-3 | User can edit the text of an existing message (sender/receiver read-only) |
| FR-4 | User can delete a message after a confirmation prompt |
| FR-5 | User can like a message; the like count is stored and displayed |
| FR-6 | Every message stores `created_at` and an `updated_at` that refreshes on edit |
| FR-7 | Invalid data (empty fields, message over 1000 characters, malformed JSON, invalid ids) produces correct 400 responses |
| FR-8 | Missing chats and unknown routes produce correct 404 responses (styled page for browsers, JSON for APIs) |

### 4.2 Non-Functional Requirements

| ID | Requirement |
| -- | ----------- |
| NFR-1 | **Usability** — responsive UI, dark/light theme from system preference |
| NFR-2 | **Security** — Helmet headers + CSP; secrets only in environment variables, never committed |
| NFR-3 | **Reliability** — centralised error handling; tested with an automated suite |
| NFR-4 | **Maintainability** — layered structure (routes → controllers → model) |
| NFR-5 | **Portability** — runs locally with `npm start` and deploys to serverless (Vercel) without code changes |

## 5. Technology Stack

| Layer | Technology | Purpose |
| ----- | ---------- | ------- |
| Runtime | Node.js 18+ | JavaScript server runtime |
| Backend | Express 5 | HTTP server, routing, middleware |
| Database | MongoDB Atlas + Mongoose 9 | Cloud persistence, schema, validation |
| Views | EJS | Server-side HTML rendering |
| Forms | method-override | PUT/DELETE from HTML forms via `?_method=` |
| Security | Helmet | Secure headers + Content-Security-Policy |
| Logging | Morgan | HTTP request logging |
| Config | dotenv | Loads `.env` locally (never committed) |
| Testing | `node:test` + Supertest | Automated API test suite |
| Deployment | Vercel (serverless) | Express app deployed as a function, Git-connected |

## 6. System Design

### 6.1 Architecture

```text
Browser / API client
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ Express app (src/app.js)                               │
│  Helmet → Morgan → JSON/urlencoded parsers             │
│  method-override → static files (/css, /js)            │
│  lazy DB connect (serverless) → chat routes            │
└────────────────────────────────────────────────────────┘
        │
        ▼
Routes (src/routes/chat.routes.js)
        │
        ▼
Controllers (src/controllers/chat.controller.js)
        │
        ▼
Model (src/models/chat.model.js) ─────► MongoDB Atlas
        │
        ▼
EJS view (HTML)  or  JSON response
```

### 6.2 Project Structure

```text
├── server.js                       # Local entry point: connect + listen
├── vercel.json                     # Vercel function config (src/app.js, includeFiles: src/**)
├── scripts/seed.js                 # Sample-data seeding (npm run seed)
├── src/
│   ├── app.js                      # Express setup, middleware, lazy DB connect
│   ├── config/db.js                # Cached MongoDB connection (serverless-safe)
│   ├── routes/chat.routes.js       # All /chats routes
│   ├── controllers/chat.controller.js  # Handlers: CRUD, search, likes
│   ├── models/chat.model.js        # Chat schema
│   ├── middleware/errorHandler.js  # 404 handler + central error handler
│   ├── views/                      # index.ejs, new.ejs, edit.ejs, 404.ejs
│   └── public/
│       ├── css/style.css           # WhatsApp-inspired responsive theme
│       └── js/chat.js              # Character counter + delete confirmation
└── tests/chat.api.test.js          # 17 automated API tests (npm test)
```

### 6.3 Data Model

| Field | Type | Rules |
| ----- | ---- | ----- |
| `_id` | ObjectId | Auto-generated by Mongoose |
| `from` | String | Required, trimmed (sender) |
| `to` | String | Required, trimmed (receiver) |
| `message` | String | Required, trimmed, maximum 1000 characters |
| `created_at` | Date | Default `Date.now()` |
| `updated_at` | Date | Default `Date.now()`; refreshed on every edit |
| `likes` | Number | Default `0`, minimum `0`; incremented by the like button |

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

### 6.4 API Design

| Method | Route | Description |
| ------ | ----- | ----------- |
| GET | `/` | Health check — `working root` |
| GET | `/chats` | List chats (HTML, or JSON with `Accept: application/json`); supports `?q=` search |
| GET | `/chats/new` | New-message form |
| POST | `/chats/new` | Create from form → redirect to `/chats`; invalid input re-renders the form with 400 |
| POST | `/chats` | Create from JSON body → `201` |
| GET | `/chats/:id` | Get one chat as JSON (404 missing, 400 invalid id) |
| GET | `/chats/:id/edit` | Pre-filled edit form (From/To read-only) |
| PUT | `/chats/:id` | Update — JSON, or form via `?_method=PUT`; refreshes `updated_at` |
| DELETE | `/chats/:id` | Delete — JSON, or form via `?_method=DELETE` |
| POST | `/chats/:id/like` | Increment likes — JSON response, or form redirect |

Error responses always use `{ "success": false, "message": "..." }` for APIs,
and a styled 404 page for browsers.

## 7. Implementation Highlights

- **Dual interface from one route set:** requests are classified as JSON or
  browser from the `Content-Type`/`Accept` headers (not `req.is()`, which
  returns false for body-less requests such as DELETE).
- **Method override:** HTML forms submit `POST /chats/:id?_method=PUT|DELETE`,
  converted to real PUT/DELETE by `method-override`.
- **Serverless readiness:** the MongoDB connection is created lazily and
  cached (`src/config/db.js`), and chat routes await it on each cold start.
  `vercel.json` bundles `src/**` (views + static assets) with the function.
- **CSP-friendly frontend:** all custom JavaScript lives in `/js/chat.js`
  (character counter + delete confirmation) because Helmet's
  Content-Security-Policy blocks inline scripts and handlers.
- **Backfill:** when `updated_at` was introduced, existing documents were
  migrated with `updated_at = created_at` so the UI could show both times.

## 8. Testing

### 8.1 Automated Tests

`npm test` runs 17 API tests (`node --test` + Supertest) against a dedicated
`whatsapp_test` database, which is dropped after the run — production data is
never touched. Coverage includes: health check, Helmet headers, styled vs.
JSON 404, empty state, create (valid/invalid/over-long/malformed JSON),
get-one (valid/missing/bad id), forms, search (including regex-special
characters), relative time, edit + `updated_at` refresh, update errors,
likes, and deletes.

### 8.2 Manual / Live Verification

In addition to the automated suite, the live deployment was verified end to
end: chat list (HTML + JSON), CSS/JS assets, seeded Atlas data responding
with `count: 7`, and server logs showing clean requests with no warnings.

## 9. Deployment

- **Database:** MongoDB Atlas free cluster, database `whatsapp`. The
  connection string is stored **only** in environment variables (local `.env`,
  gitignored; Vercel project env) — never in the repository. Only a
  placeholder template exists in `.env.example`.
- **Hosting:** Vercel serverless deployment from the GitHub `main` branch.
  Live at **https://paigam-eight.vercel.app/chats**.
- **Run locally:** `npm install`, copy `.env.example` to `.env`, optionally
  `npm run seed`, then `npm start` → http://localhost:8080/chats

## 10. Challenges Faced and Solutions

| Challenge | Solution |
| --------- | -------- |
| HTML forms cannot send PUT/DELETE | `method-override` with `?_method=PUT` / `?_method=DELETE` |
| Body-less DELETE requests misdetected as browser requests | Detect JSON from `Content-Type`/`Accept` headers instead of `req.is()` |
| Malformed JSON returned `500` | Central handler maps `entity.parse.failed` to `400 Invalid JSON` |
| Mongoose `new: true` deprecation warning | Replaced with `{ returnDocument: "after" }` |
| Helmet CSP blocked inline scripts/handlers | Moved character counter and delete confirmation into external `/js/chat.js` |
| Vercel deployment returned `500` (`ECONNREFUSED 127.0.0.1:27017`) | Root cause: `MONGO_URI` was missing in Vercel, so the code fell back to localhost. Set the Atlas URI as a Vercel environment variable and redeployed to production |
| Special character `@` in the Atlas password broke the URI | URL-encoded it as `%40` in the connection string |

## 11. Results

All planned features are implemented and verified:

- ✅ Full CRUD (create, read, update, delete) through both UI and API
- ✅ Search, likes, relative timestamps, delete confirmation, empty state,
  character counter, read-only edit fields
- ✅ Consistent validation and error handling (400/404/500)
- ✅ 17/17 automated tests passing
- ✅ Live deployment on Vercel + MongoDB Atlas, serving real data

> **Screenshots:** *(add screenshots of the chat list, new-message form, and
> edit form here before final submission)*

## 12. Future Scope

- User authentication — only the sender can edit/delete their own messages
- Real-time updates with WebSockets (no page refresh needed)
- Per-user likes (one like per user) and other reactions
- Pagination for long chat lists
- Message pinning and unread indicators
- Rich text / emoji picker and file attachments

## 13. Conclusion

Paigam started as a basic MongoDB-with-Express exercise and grew into a
complete, tested, deployed mini project. It demonstrates the full journey of
a modern web app: schema design, RESTful routes, server-rendered views,
form handling, security middleware, automated testing, cloud database
hosting, and serverless deployment — with the discipline of keeping secrets
in environment variables and never touching production data from tests.

## 14. References

- Express.js documentation — https://expressjs.com
- Mongoose documentation — https://mongoosejs.com
- MongoDB Atlas documentation — https://www.mongodb.com/docs/atlas
- EJS documentation — https://ejs.co
- Helmet documentation — https://helmetjs.com
- Vercel documentation — https://vercel.com/docs
- Node.js test runner — https://nodejs.org/api/test.html
- Apna College Full Stack Web Development Course (Phase 09 — MongoDB with Express)
