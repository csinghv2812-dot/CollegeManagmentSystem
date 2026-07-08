const express = require("express");
const router = express.Router();
const subjectController = require("../Controller/SubjectController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all subjects
router.get("/", subjectController.getAllSubjects);

// Get subjects by course
router.get("/course/:courseId", subjectController.getSubjectsByCourse);

// Get subjects by semester
router.get("/semester/:semester", subjectController.getSubjectsBySemester);

// Get subjects by faculty
router.get("/faculty/:facultyId", subjectController.getSubjectsByFaculty);

// Get subject by ID
router.get("/:id", subjectController.getSubjectById);

// Create new subject (Admin only)
router.post("/", roleMiddleware.authorize(["Admin"]), subjectController.createSubject);

// Update subject (Admin only)
router.put("/:id", roleMiddleware.authorize(["Admin"]), subjectController.updateSubject);

// Delete subject (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), subjectController.deleteSubject);

module.exports = router;
