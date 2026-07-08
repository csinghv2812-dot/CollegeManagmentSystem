const express = require("express");
const router = express.Router();
const marksController = require("../Controller/MarksController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all marks
router.get("/", roleMiddleware.authorize(["Admin", "Faculty"]), marksController.getAllMarks);

// Get marks by student
router.get("/student/:studentId", marksController.getMarksByStudent);

// Get marks by subject
router.get("/subject/:subjectId", marksController.getMarksBySubject);

// Get marks by exam type
router.get("/exam/:examType", marksController.getMarksByExamType);

// Get student performance
router.get("/performance/:studentId", marksController.getStudentPerformance);

// Get marks by ID
router.get("/:id", marksController.getMarksById);

// Create marks record (Faculty or Admin)
router.post("/", roleMiddleware.authorize(["Admin", "Faculty"]), marksController.createMarks);

// Update marks (Faculty or Admin)
router.put("/:id", roleMiddleware.authorize(["Admin", "Faculty"]), marksController.updateMarks);

// Delete marks (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), marksController.deleteMarks);

module.exports = router;
