const express = require("express");
const router = express.Router();
const attendanceController = require("../Controller/AttendanceController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all attendance records
router.get("/", roleMiddleware.authorize(["Admin", "Faculty"]), attendanceController.getAllAttendance);

// Get attendance by student
router.get("/student/:studentId", attendanceController.getAttendanceByStudent);

// Get attendance by subject
router.get("/subject/:subjectId", attendanceController.getAttendanceBySubject);

// Get attendance by date range
router.get("/range", attendanceController.getAttendanceByDateRange);

// Get attendance statistics
router.get("/stats", roleMiddleware.authorize(["Admin", "Faculty"]), attendanceController.getAttendanceStats);

// Get attendance percentage
router.get("/percentage/:studentId/:subjectId", attendanceController.getAttendancePercentage);

// Get attendance by ID
router.get("/:id", attendanceController.getAttendanceById);

// Mark attendance (Faculty or Admin)
router.post("/", roleMiddleware.authorize(["Admin", "Faculty"]), attendanceController.markAttendance);

// Update attendance (Faculty or Admin)
router.put("/:id", roleMiddleware.authorize(["Admin", "Faculty"]), attendanceController.updateAttendance);

// Delete attendance (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), attendanceController.deleteAttendance);

module.exports = router;
