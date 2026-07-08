const express = require("express");
const router = express.Router();
const courseController = require("../Controller/CourseController");
const subjectController = require("../Controller/SubjectController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all courses
router.get("/", courseController.getAllCourses);

// Get courses by department
router.get("/department/:departmentId", courseController.getCoursesByDepartment);

// Frontend compatibility alias
router.get("/:courseId/subjects", subjectController.getSubjectsByCourse);

// Get course by ID
router.get("/:id", courseController.getCourseById);

// Create new course (Admin only)
router.post("/", roleMiddleware.authorize(["Admin"]), courseController.createCourse);

// Update course (Admin only)
router.put("/:id", roleMiddleware.authorize(["Admin"]), courseController.updateCourse);

// Delete course (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), courseController.deleteCourse);

module.exports = router;
