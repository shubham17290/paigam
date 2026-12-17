const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  from: {
    type: String,
    required: [true, "Sender (from) is required"],
    trim: true,
  },
  to: {
    type: String,
    required: [true, "Receiver (to) is required"],
    trim: true,
  },
  message: {
    type: String,
    required: [true, "Message is required"],
    trim: true,
    maxlength: [1000, "Message cannot exceed 1000 characters"],
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
  likes: {
    type: Number,
    default: 0,
    min: 0,
  },
  // _id is added automatically by Mongoose (ObjectId) for every document.
});

const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;
