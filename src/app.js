const express = require("express");
const path = require("path");
const methodOverride = require("method-override");
const helmet = require("helmet");
const morgan = require("morgan");
const chatRoutes = require("./routes/chat.routes");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Security headers (CSP allows our external CSS/JS + data: favicon)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
      },
    },
  })
);
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev")); // request logging (kept quiet under tests)
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// HTML forms can only send GET/POST, so ?_method=PUT lets a form send a PUT request
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public"))); // css and js files, the static ones

app.get("/", (req, res) => {
  res.send("working root");
});

// Ensure MongoDB is connected before chat routes run. Locally server.js
// connects at startup; on Vercel (serverless) this lazily connects once per
// instance because src/app.js is the detected Express entrypoint.
app.use("/chats", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/chats", chatRoutes);

// 404 handler for unknown routes
app.use(notFound);

// Central error handler (Express 5 forwards async errors here automatically)
app.use(errorHandler);

module.exports = app;
