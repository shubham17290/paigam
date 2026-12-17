process.env.NODE_ENV = "test";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");

const app = require("../src/app");
const Chat = require("../src/models/chat.model");

// Tests always run against a dedicated throwaway database, never the real one.
const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/whatsapp_test";
const MISSING_ID = "507f1f77bcf86cd799439011"; // valid ObjectId, no such chat

let chatId;
let createdAt;

before(async () => {
  await mongoose.connect(TEST_MONGO_URI);
  await Chat.deleteMany({});
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

test("GET / returns working root", async () => {
  const res = await request(app).get("/");
  assert.equal(res.status, 200);
  assert.match(res.text, /working root/);
});

test("helmet security headers are set", async () => {
  const res = await request(app).get("/chats");
  assert.match(res.headers["content-security-policy"] || "", /default-src/);
  assert.equal(res.headers["x-content-type-options"], "nosniff");
});

test("unknown route: JSON 404 for APIs, styled page for browsers", async () => {
  const api = await request(app).get("/no-such-route").set("Accept", "application/json");
  assert.equal(api.status, 404);
  assert.equal(api.body.message, "Route not found");

  const web = await request(app).get("/no-such-route").set("Accept", "text/html");
  assert.equal(web.status, 404);
  assert.match(web.text, /404/);
  assert.match(web.text, /Back to Chats/);
});

test("empty database shows the empty state", async () => {
  const res = await request(app).get("/chats");
  assert.equal(res.status, 200);
  assert.match(res.text, /empty-state/);
  assert.match(res.text, /No messages yet/);
});

test("POST /chats (JSON) creates a chat with timestamps and likes=0", async () => {
  const res = await request(app)
    .post("/chats")
    .send({ from: "Tester", to: "Receiver", message: "original test message" });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  chatId = res.body.data._id;
  createdAt = res.body.data.created_at;
  assert.ok(res.body.data.created_at);
  assert.ok(res.body.data.updated_at);
  assert.equal(res.body.data.likes, 0);
});

test("POST /chats validation: empty fields and over-long message -> 400", async () => {
  const empty = await request(app).post("/chats").send({ from: "", to: "", message: "" });
  assert.equal(empty.status, 400);

  const long = await request(app)
    .post("/chats")
    .send({ from: "A", to: "B", message: "x".repeat(1001) });
  assert.equal(long.status, 400);
});

test("POST /chats malformed JSON -> 400 (not 500)", async () => {
  const res = await request(app)
    .post("/chats")
    .set("Content-Type", "application/json")
    .send("{bad json");
  assert.equal(res.status, 400);
  assert.match(res.body.message, /Invalid JSON/);
});

test("GET /chats/:id returns the chat; missing -> 404; bad id -> 400", async () => {
  const ok = await request(app).get(`/chats/${chatId}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.message, "original test message");

  const missing = await request(app).get(`/chats/${MISSING_ID}`);
  assert.equal(missing.status, 404);

  const bad = await request(app).get("/chats/badid123");
  assert.equal(bad.status, 400);
});

test("GET /chats/new renders the form with external js", async () => {
  const res = await request(app).get("/chats/new");
  assert.equal(res.status, 200);
  assert.match(res.text, /action="\/chats\/new"/);
  assert.match(res.text, /message-count/);
  assert.match(res.text, /\/js\/chat\.js/);
});

test("POST /chats/new (form) creates and redirects; invalid re-renders with 400", async () => {
  const ok = await request(app)
    .post("/chats/new")
    .type("form")
    .send({ from: "FormTester", to: "Receiver", message: "created via form in tests" });
  assert.equal(ok.status, 302);
  assert.match(ok.headers.location, /\/chats/);

  const bad = await request(app)
    .post("/chats/new")
    .type("form")
    .send({ from: "", to: "", message: "" });
  assert.equal(bad.status, 400);
  assert.match(bad.text, /chat-form/);
});

test("search filters chats; regex chars cannot crash it", async () => {
  const res = await request(app).get("/chats?q=Tester").set("Accept", "application/json");
  assert.equal(res.status, 200);
  assert.ok(res.body.data.length >= 2);
  assert.ok(res.body.data.every((c) => /Tester/i.test(c.from + c.to + c.message)));

  const paren = await request(app).get("/chats?q=%28");
  assert.equal(paren.status, 200);
});

test("main page shows relative time, like button and delete confirm wiring", async () => {
  const res = await request(app).get("/chats");
  assert.equal(res.status, 200);
  assert.match(res.text, /(just now|min ago|hrs? ago|Yesterday|days ago)/);
  assert.match(res.text, /❤️ 0/);
  assert.match(res.text, /\/js\/chat\.js/);
});

test("GET edit form is pre-filled with read-only From/To", async () => {
  const res = await request(app).get(`/chats/${chatId}/edit`);
  assert.equal(res.status, 200);
  assert.match(res.text, /original test message/);
  assert.equal((res.text.match(/readonly/g) || []).length >= 2, true);

  const missing = await request(app).get(`/chats/${MISSING_ID}/edit`).set("Accept", "text/html");
  assert.equal(missing.status, 404);
  assert.match(missing.text, /Chat not found/);
});

test("PUT via form updates message, refreshes updated_at, keeps created_at", async () => {
  const before = (await request(app).get(`/chats/${chatId}`)).body.data;
  await new Promise((r) => setTimeout(r, 1100));

  const res = await request(app)
    .post(`/chats/${chatId}?_method=PUT`)
    .type("form")
    .send({ from: "Tester", to: "Receiver", message: "edited via form in tests" });
  assert.equal(res.status, 302);

  const after = (await request(app).get(`/chats/${chatId}`)).body.data;
  assert.equal(after.message, "edited via form in tests");
  assert.ok(new Date(after.updated_at) > new Date(before.updated_at));
  assert.equal(after.created_at, createdAt);
});

test("PUT errors: invalid form -> 400 edit page; JSON missing -> 404; bad id -> 400", async () => {
  const badForm = await request(app)
    .post(`/chats/${chatId}?_method=PUT`)
    .type("form")
    .send({ from: "", to: "", message: "" });
  assert.equal(badForm.status, 400);
  assert.match(badForm.text, /chat-form/);

  const missing = await request(app)
    .put(`/chats/${MISSING_ID}`)
    .send({ from: "A", to: "B", message: "hi" });
  assert.equal(missing.status, 404);

  const badId = await request(app)
    .put("/chats/badid123")
    .send({ from: "A", to: "B", message: "hi" });
  assert.equal(badId.status, 400);
});

test("likes: form and JSON likes increment; missing/bad ids handled", async () => {
  const form = await request(app).post(`/chats/${chatId}/like`).type("form").send({});
  assert.equal(form.status, 302);
  let data = (await request(app).get(`/chats/${chatId}`)).body.data;
  assert.equal(data.likes, 1);

  const json = await request(app).post(`/chats/${chatId}/like`).set("Accept", "application/json");
  assert.equal(json.status, 200);
  assert.equal(json.body.data.likes, 2);

  const missing = await request(app).post(`/chats/${MISSING_ID}/like`).set("Accept", "application/json");
  assert.equal(missing.status, 404);

  const badForm = await request(app)
    .post("/chats/badid123/like")
    .set("Accept", "text/html")
    .type("form")
    .send({});
  assert.equal(badForm.status, 404);
  assert.match(badForm.text, /Chat not found/);
});

test("DELETE via form and via JSON remove chats; errors handled", async () => {
  const list = (await request(app).get("/chats").set("Accept", "application/json")).body.data;
  const formChat = list.find((c) => c.from === "FormTester");

  const formDel = await request(app).post(`/chats/${formChat._id}?_method=DELETE`).type("form").send({});
  assert.equal(formDel.status, 302);
  assert.equal((await request(app).get(`/chats/${formChat._id}`)).status, 404);

  const jsonDel = await request(app).delete(`/chats/${chatId}`).set("Accept", "application/json");
  assert.equal(jsonDel.status, 200);
  assert.equal(jsonDel.body.success, true);
  assert.equal((await request(app).get(`/chats/${chatId}`)).status, 404);

  const missing = await request(app).delete(`/chats/${MISSING_ID}`).set("Accept", "application/json");
  assert.equal(missing.status, 404);

  const bad = await request(app).delete("/chats/badid123").set("Accept", "application/json");
  assert.equal(bad.status, 400);
});
