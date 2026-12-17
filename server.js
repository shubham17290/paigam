require("dotenv").config(); // load .env before requiring app/db (they read env at load time)

const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 8080;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`App is listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  }
}

startServer();
