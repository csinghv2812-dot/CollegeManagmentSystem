const express = require("express");
const router = express.Router();
const feesController = require("../Controller/FeesController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all fees
router.get("/", roleMiddleware.authorize(["Admin", "Faculty"]), feesController.getAllFees);

// Get fees by student
router.get("/student/:studentId", feesController.getFeesByStudent);

// Get fees by status
router.get("/status/:status", feesController.getFeesByStatus);

// Get fee statistics (Admin only)
router.get("/statistics", roleMiddleware.authorize(["Admin"]), feesController.getFeeStatistics);
router.get("/stats", roleMiddleware.authorize(["Admin"]), feesController.getFeeStatistics);

// Get overdue fees (Admin only)
router.get("/overdue", roleMiddleware.authorize(["Admin"]), feesController.getOverdueFees);

// Get fee by ID
router.get("/:id", feesController.getFeeById);

// Create fee record (Admin only)
router.post("/", roleMiddleware.authorize(["Admin"]), feesController.createFee);

// Update fee (Admin only)
router.put("/:id", roleMiddleware.authorize(["Admin"]), feesController.updateFee);

// Delete fee (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), feesController.deleteFee);

// Mark fee as paid (Admin or Student)
router.patch("/:id/mark-paid", feesController.markFeeAsPaid);
router.post("/:id/pay", feesController.markFeeAsPaid);

module.exports = router;
