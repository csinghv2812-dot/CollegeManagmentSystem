const express = require("express");
const router = express.Router();
const dashboardController = require("../Controller/DashboardController");
const authMiddleware = require("../Middleware/AuthMiddleware");
const roleMiddleware = require("../Middleware/RoleMiddleware");

router.use(authMiddleware.authenticate);

router.get("/admin", roleMiddleware.authorize(["Admin"]), dashboardController.getAdminStats);
router.get("/faculty", roleMiddleware.authorize(["Faculty"]), dashboardController.getFacultyStats);
router.get("/student", roleMiddleware.authorize(["Student"]), dashboardController.getStudentStats);

module.exports = router;
