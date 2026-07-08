const express = require("express");
const router = express.Router();
const studentController = require("../Controller/StudentController");
const attendanceController = require("../Controller/AttendanceController");
const marksController = require("../Controller/MarksController");
const feesController = require("../Controller/FeesController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all students
router.get("/", studentController.getAllStudents);

// Get students by department
router.get("/department/:departmentId", studentController.getStudentsByDepartment);

// Get students by course
router.get("/course/:courseId", studentController.getStudentsByCourse);

// Get students by semester
router.get("/semester/:semester", studentController.getStudentsBySemester);

// Frontend compatibility aliases
router.get("/:studentId/attendance", attendanceController.getAttendanceByStudent);
router.get("/:studentId/marks", marksController.getMarksByStudent);
router.get("/:studentId/fees", feesController.getFeesByStudent);

// Get student by ID
router.get("/:id", studentController.getStudentById);

// Create new student (Admin or Faculty)
router.post("/", roleMiddleware.authorize(["Admin", "Faculty"]), studentController.createStudent);

// Update student (Admin or Faculty)
router.put("/:id", roleMiddleware.authorize(["Admin", "Faculty"]), studentController.updateStudent);

// Delete student (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), studentController.deleteStudent);

module.exports = router;
