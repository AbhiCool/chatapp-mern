const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const isAuthenticated = require("../middlewares/isAuthenticated");

const upload = require("../config/multer");

router.post("/register", userController.register);
router.post("/login", userController.login);
router.get("/logout", isAuthenticated, userController.logout);
router.get("/profile", isAuthenticated, userController.getProfile);
router.put(
  "/update-profile",
  isAuthenticated,
  upload.single("avatar"),
  userController.updateProfile
);

module.exports = router;
