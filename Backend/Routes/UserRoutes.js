const express = require("express");
const router = express.Router();
const userController = require("../Controller/UserController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all users (Admin only)
router.get("/", roleMiddleware.authorize(["Admin"]), userController.getAllUsers);

// Get users by role (Admin only)
router.get("/role/:role", roleMiddleware.authorize(["Admin"]), userController.getUsersByRole);

// Get user by ID (Admin or self)
router.get("/:id", userController.getUserById);

// Create new user (Admin only)
router.post("/", roleMiddleware.authorize(["Admin"]), userController.createUser);

// Update user (Admin or self)
router.put("/:id", userController.updateUser);

// Delete user (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), userController.deleteUser);

// Reset user password (Admin only)
router.post("/:id/reset-password", roleMiddleware.authorize(["Admin"]), userController.resetPassword);

// Toggle user status (Admin only)
router.patch("/:id/toggle-status", roleMiddleware.authorize(["Admin"]), userController.toggleUserStatus);

module.exports = router;
