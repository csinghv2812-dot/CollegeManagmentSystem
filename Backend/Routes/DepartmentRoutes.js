const express = require("express");
const router = express.Router();
const departmentController = require("../Controller/DepartmentController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

// All routes are protected
router.use(authMiddleware.authenticate);

// Get all departments
router.get("/", departmentController.getAllDepartments);

// Get department by code
router.get("/code/:code", departmentController.getDepartmentByCode);

// Get department by ID
router.get("/:id", departmentController.getDepartmentById);

// Create new department (Admin only)
router.post("/", roleMiddleware.authorize(["Admin"]), departmentController.createDepartment);

// Update department (Admin only)
router.put("/:id", roleMiddleware.authorize(["Admin"]), departmentController.updateDepartment);

// Delete department (Admin only)
router.delete("/:id", roleMiddleware.authorize(["Admin"]), departmentController.deleteDepartment);

module.exports = router;
