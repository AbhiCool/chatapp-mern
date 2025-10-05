const express = require("express");
const router = express.Router();

const messageController = require("../controllers/message.controller");
const isAuthenticated = require("../middlewares/isAuthenticated");
const upload = require("../config/multer");

router.get("/get-all-users", isAuthenticated, messageController.getAllUsers);

router.get("/get-messages/:id", isAuthenticated, messageController.getMessages);

router.post(
  "/send-message",
  isAuthenticated,
  upload.single("media"),
  messageController.sendMessage
);

module.exports = router;
