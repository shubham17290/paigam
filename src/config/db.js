const mongoose = require("mongoose");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/whatsapp";

// Cache the connection promise so serverless invocations (Vercel) can reuse
// an existing connection instead of opening a new one on every request.
let connectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Allow a fresh attempt after a previous connection closed or failed.
  if (mongoose.connection.readyState === 0) {
    connectionPromise = null;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(MONGO_URI)
      .then((conn) => {
        console.log("connection successful");
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
}

module.exports = connectDB;
