const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const sequelize = require("./Config/db");

// Load environment variables
dotenv.config();

// Import models to establish relationships
require("./Models");

// Import routes
const authRoutes = require("./Routes/AuthRoutes");
const userRoutes = require("./Routes/UserRoutes");
const departmentRoutes = require("./Routes/DepartmentRoutes");
const courseRoutes = require("./Routes/CourseRoutes");
const studentRoutes = require("./Routes/StudentsRoutes");
const facultyRoutes = require("./Routes/FacultyRoutes");
const subjectRoutes = require("./Routes/SubjectRoutes");
const attendanceRoutes = require("./Routes/AttendanceRoutes");
const marksRoutes = require("./Routes/MarksRoutes");
const feesRoutes = require("./Routes/FeesRoutes");
const dashboardRoutes = require("./Routes/DashboardRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/marks", marksRoutes);
app.use("/api/fees", feesRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : "",
  });
});

const startServer = async (port) => {
  try {
    await sequelize.sync();
    console.log("✓ Database Synced Successfully");

    const server = app.listen(port, () => {
      console.log(`✓ Server running on port ${port}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`✓ API ready at http://localhost:${port}/api`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        const fallbackPort = port + 1;
        console.error(`✗ Port ${port} is already in use. Trying ${fallbackPort}...`);
        server.close(() => startServer(fallbackPort));
      } else {
        console.error("✗ Server error:", error);
        process.exit(1);
      }
    });
  } catch (err) {
    console.error("✗ Database sync error:", err);
    process.exit(1);
  }
};

startServer(Number(process.env.PORT || 3000));
