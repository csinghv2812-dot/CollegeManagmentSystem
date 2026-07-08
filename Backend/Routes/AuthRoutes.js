const express = require("express");
const router = express.Router();
const authController = require("../Controller/AuthController");
const authMiddleware = require("../Middleware/AuthMiddleware");

router.post("/register", authController.register);
router.post("/login", authController.login);

router.use(authMiddleware.authenticate);

router.post("/logout", authController.logout);
// Keep legacy route names
router.get("/current-user", authController.getCurrentUser);
router.put("/change-password", authController.changePassword);

// Aliases to match frontend expectations
router.get("/profile", authController.getCurrentUser);
router.put("/profile", authController.updateProfile);
router.put("/password", authController.changePassword);

module.exports = router;
