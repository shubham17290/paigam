const Chat = require("../models/chat.model");

// JSON requests are detected from headers (not req.is(), which returns false
// for body-less requests like DELETE).
function isJsonRequest(req) {
  return (
    (req.get("Content-Type") || "").includes("application/json") ||
    (req.get("Accept") || "").includes("application/json")
  );
}

// Styled 404 page for browser requests (chat not found)
function chatNotFound(res) {
  return res.status(404).render("404", { message: "Chat not found" });
}

// Index route for chats (optional ?q= search on from/to/message)
async function getAllChats(req, res) {
  const q = (req.query.q || "").trim();
  const query = q
    ? {
        $or: ["from", "to", "message"].map((field) => ({
          [field]: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
        })),
      }
    : {};
  let chats = await Chat.find(query).sort({ created_at: 1 });

  if (req.get("Accept")?.includes("application/json")) {
    return res.json({ success: true, count: chats.length, data: chats });
  }

  res.render("index", { chats, q });
}

// GET form to add a new chat
function renderNewChatForm(req, res) {
  res.render("new", { error: null, form: {} });
}

// POST a new chat from the form, save it, then show it on the main page
async function createChatFromForm(req, res) {
  const { from, to, message } = req.body;
  try {
    await Chat.create({ from, to, message });
    res.redirect("/chats");
  } catch (err) {
    if (err.name === "ValidationError") {
      return res
        .status(400)
        .render("new", { error: err.message, form: { from, to, message } });
    }
    throw err;
  }
}

// GET one chat by id
async function getChatById(req, res) {
  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }
  res.json({ success: true, data: chat });
}

// GET edit form for one chat — displays the current message for editing
async function renderEditChatForm(req, res) {
  let chat;
  try {
    chat = await Chat.findById(req.params.id);
  } catch (err) {
    if (err.name === "CastError") {
      return chatNotFound(res);
    }
    throw err;
  }
  if (!chat) {
    return chatNotFound(res);
  }
  res.render("edit", { chat, error: null });
}

// POST create a new chat
async function createChat(req, res) {
  const { from, to, message } = req.body;
  const chat = await Chat.create({ from, to, message });
  res.status(201).json({ success: true, data: chat });
}

// PUT update a chat by id (from the edit form, or as a JSON API request)
async function updateChat(req, res) {
  const { from, to, message } = req.body;
  const isJson = isJsonRequest(req);

  let chat;
  try {
    chat = await Chat.findByIdAndUpdate(
      req.params.id,
      { from, to, message, updated_at: new Date() },
      { returnDocument: "after", runValidators: true }
    );
  } catch (err) {
    if (err.name === "ValidationError" && !isJson) {
      return res.status(400).render("edit", {
        chat: { _id: req.params.id, from, to, message },
        error: err.message,
      });
    }
    if (err.name === "CastError" && !isJson) {
      return chatNotFound(res);
    }
    throw err;
  }

  if (!chat) {
    if (isJson) {
      return res
        .status(404)
        .json({ success: false, message: "Chat not found" });
    }
    return chatNotFound(res);
  }

  if (isJson) {
    return res.json({ success: true, data: chat });
  }
  res.redirect("/chats");
}

// DELETE a chat by id (from the Delete button form, or as a JSON API request)
async function deleteChat(req, res) {
  const isJson = isJsonRequest(req);
  let chat;
  try {
    chat = await Chat.findByIdAndDelete(req.params.id);
  } catch (err) {
    if (err.name === "CastError" && !isJson) {
      return chatNotFound(res);
    }
    throw err;
  }
  if (!chat) {
    if (isJson) {
      return res.status(404).json({ success: false, message: "Chat not found" });
    }
    return chatNotFound(res);
  }
  if (isJson) {
    return res.json({ success: true, message: "Chat deleted successfully" });
  }
  res.redirect("/chats");
}

// POST like a chat — increments the like counter by 1
async function likeChat(req, res) {
  const isJson = isJsonRequest(req);
  let chat;
  try {
    chat = await Chat.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { returnDocument: "after" }
    );
  } catch (err) {
    if (err.name === "CastError" && !isJson) {
      return chatNotFound(res);
    }
    throw err;
  }
  if (!chat) {
    if (isJson) {
      return res.status(404).json({ success: false, message: "Chat not found" });
    }
    return chatNotFound(res);
  }
  if (isJson) {
    return res.json({ success: true, data: chat });
  }
  res.redirect("/chats");
}

module.exports = {
  getAllChats,
  renderNewChatForm,
  createChatFromForm,
  getChatById,
  renderEditChatForm,
  createChat,
  updateChat,
  deleteChat,
  likeChat,
};
