# Contributing to Paigam

Thanks for your interest in improving Paigam! 🎉 This document explains how to
get set up and how to submit changes.

## Prerequisites

- **Node.js 22+** (see [`.nvmrc`](.nvmrc) — run `nvm use` if you use nvm)
- A local **MongoDB** instance (or set `TEST_MONGO_URI` to any MongoDB URL for tests)

## Getting started

```bash
# 1. Fork and clone the repo
git clone https://github.com/shubham17290/paigam.git
cd paigam

# 2. Install dependencies
npm install

# 3. Configure environment (optional — sensible defaults are provided)
cp .env.example .env

# 4. (Optional) Load sample chats
npm run seed

# 5. Start the server
npm start
```

The app will be available at http://localhost:8080/chats.

## Running the tests

The suite runs against a throwaway MongoDB database and uses
[`node:test`](https://nodejs.org/api/test.html) + Supertest.

```bash
# Point the tests at any MongoDB instance
export TEST_MONGO_URI="mongodb://127.0.0.1:27017/whatsapp_test"

npm test
```

> On every push/pull request to `main`, GitHub Actions spins up a MongoDB
> service container and runs the full suite automatically.

## Project layout

```
server.js                 App entrypoint (loads env, connects DB, listens)
src/
  app.js                  Express app (routes, middleware, security headers)
  config/db.js            Mongoose connection helper (cached for serverless)
  controllers/            Request handlers
  models/chat.model.js    Mongoose schema
  routes/                 Route definitions
  views/                  EJS templates
  public/                 Static CSS/JS
tests/chat.api.test.js    17 automated API tests
scripts/seed.js           Sample-data seeder
```

## Submitting changes

1. Create a feature branch (`git checkout -b fix/short-description`).
2. Make your change with tests where it makes sense.
3. Ensure `npm test` passes.
4. Commit with a clear message and open a pull request against `main`.

Please use the provided issue and pull-request templates, and be kind — this is
a learning project and we welcome contributors of all experience levels. 💙
