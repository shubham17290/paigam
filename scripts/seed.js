require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const Chat = require("../src/models/chat.model");

async function initDB() {
  try {
    await connectDB();

    const sampleChats = [
      {
        from: "neha",
        to: "priya",
        message: "send me your exam sheets",
        created_at: new Date()
      },
      {
        from: "mohit",
        to: "priya",
        message: "send me your exam sheets",
        created_at: new Date()
      },
      {
        from: "priya",
        to: "mohit",
        message: "yes, I will send them today",
        created_at: new Date()
      },
      {
        from: "rahul",
        to: "priya",
        message: "did you complete the assignment?",
        created_at: new Date()
      },
      {
        from: "priya",
        to: "rahul",
        message: "almost done, sending in 10 minutes",
        created_at: new Date()
      },
      {
        from: "neha",
        to: "mohit",
        message: "are we meeting for the project discussion?",
        created_at: new Date()
      },
      {
        from: "mohit",
        to: "neha",
        message: "yes, at 5 pm in the library",
        created_at: new Date()
      }
    ];

    // Clear old chats first so running this again doesn't create duplicates
    await Chat.deleteMany({});
    const res = await Chat.insertMany(sampleChats);
    console.log(res);
    console.log(`Inserted ${res.length} chats`);
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

initDB();
