const express = require("express");
const router = express.Router();
const facultyController = require("../Controller/FacultyController");
const subjectController = require("../Controller/SubjectController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all faculty
router.get("/", facultyController.getAllFaculty);

// Get faculty by department
router.get("/department/:departmentId", facultyController.getFacultyByDepartment);

// Get faculty by designation
router.get("/designation/:designation", facultyController.getFacultyByDesignation);

// Frontend compatibility alias
router.get("/:facultyId/subjects", subjectController.getSubjectsByFaculty);

// Get faculty by ID
router.get("/:id", facultyController.getFacultyById);

// Create new faculty (Admin only)
router.post("/", roleMiddleware.authorize(["Admin"]), facultyController.createFaculty);

// Update faculty (Admin or self)
router.put("/:id", roleMiddleware.authorize(["Admin"]), facultyController.updateFaculty);

// Delete faculty (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), facultyController.deleteFaculty);

module.exports = router;
