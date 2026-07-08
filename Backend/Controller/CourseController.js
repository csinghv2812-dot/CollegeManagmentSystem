const { Course, Department } = require("../Models/index");

// Get all courses
exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.findAll({
      include: {
        model: Department,
        attributes: ["departmentName", "departmentCode"],
      },
      order: [["courseId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Courses fetched successfully",
      data: courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
      error: error.message,
    });
  }
};

// Get course by ID
exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByPk(id, {
      include: {
        model: Department,
        attributes: ["departmentName", "departmentCode"],
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch course",
      error: error.message,
    });
  }
};

// Create a new course
exports.createCourse = async (req, res) => {
  try {
    const { courseName, courseCode, duration, totalSemesters, departmentId } = req.body;

    // Validate required fields
    if (!courseName || !courseCode || !duration || !totalSemesters || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if course code already exists
    const existingCourse = await Course.findOne({
      where: { courseCode },
    });

    if (existingCourse) {
      return res.status(400).json({
        success: false,
        message: "Course code already exists",
      });
    }

    // Verify department exists
    const department = await Department.findByPk(departmentId);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // Create course
    const course = await Course.create({
      courseName,
      courseCode,
      duration,
      totalSemesters,
      departmentId,
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create course",
      error: error.message,
    });
  }
};

// Update course
exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { courseName, courseCode, duration, totalSemesters, departmentId } = req.body;

    // Find course
    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check if new course code already exists (if being changed)
    if (courseCode && courseCode !== course.courseCode) {
      const existingCourse = await Course.findOne({
        where: { courseCode },
      });

      if (existingCourse) {
        return res.status(400).json({
          success: false,
          message: "Course code already exists",
        });
      }
    }

    // Verify department exists (if being updated)
    if (departmentId && departmentId !== course.departmentId) {
      const department = await Department.findByPk(departmentId);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }
    }

    // Update course
    await course.update({
      courseName: courseName || course.courseName,
      courseCode: courseCode || course.courseCode,
      duration: duration || course.duration,
      totalSemesters: totalSemesters || course.totalSemesters,
      departmentId: departmentId || course.departmentId,
    });

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update course",
      error: error.message,
    });
  }
};

// Delete course
exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    await course.destroy();

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete course",
      error: error.message,
    });
  }
};

// Get courses by department
exports.getCoursesByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;

    // Verify department exists
    const department = await Department.findByPk(departmentId);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    const courses = await Course.findAll({
      where: { departmentId },
      include: {
        model: Department,
        attributes: ["departmentName", "departmentCode"],
      },
      order: [["courseId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
      error: error.message,
    });
  }
};
