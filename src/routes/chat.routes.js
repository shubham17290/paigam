const express = require("express");
const chatController = require("../controllers/chat.controller");

const router = express.Router();

// Index route for chats
router.get("/", chatController.getAllChats);

// GET form to add a new chat — must be before /:id, otherwise
// Express would treat "new" as an id.
router.get("/new", chatController.renderNewChatForm);

// POST a new chat from the form, save it, then show it on the main page
router.post("/new", chatController.createChatFromForm);

// GET one chat by id
router.get("/:id", chatController.getChatById);

// GET edit form for one chat — displays the current message for editing
router.get("/:id/edit", chatController.renderEditChatForm);

// POST create a new chat
router.post("/", chatController.createChat);

// PUT update a chat by id (from the edit form, or as a JSON API request)
router.put("/:id", chatController.updateChat);

// DELETE a chat by id (from the Delete button form, or as a JSON API request)
router.delete("/:id", chatController.deleteChat);

// POST like a chat (heart button form, or JSON API request)
router.post("/:id/like", chatController.likeChat);

module.exports = router;
