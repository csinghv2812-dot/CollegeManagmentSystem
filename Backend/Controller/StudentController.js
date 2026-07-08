const { Student, User, Department, Course } = require("../Models/index");

// Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [
        {
          model: User,
          attributes: ["fullName", "email"],
        },
        {
          model: Department,
          attributes: ["departmentName"],
        },
        {
          model: Course,
          attributes: ["courseName"],
        },
      ],
      order: [["studentId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Students fetched successfully",
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};

// Get student by ID
exports.getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id, {
      include: [
        {
          model: User,
          attributes: ["fullName", "email"],
        },
        {
          model: Department,
          attributes: ["departmentName"],
        },
        {
          model: Course,
          attributes: ["courseName"],
        },
      ],
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch student",
      error: error.message,
    });
  }
};

// Create a new student
exports.createStudent = async (req, res) => {
  try {
    const {
      enrollmentNo,
      rollNo,
      phone,
      gender,
      dateOfBirth,
      address,
      semester,
      admissionYear,
      userId,
      courseId,
      departmentId,
    } = req.body;

    // Validate required fields
    if (
      !enrollmentNo ||
      !rollNo ||
      !phone ||
      !gender ||
      !dateOfBirth ||
      !address ||
      !semester ||
      !admissionYear ||
      !userId ||
      !courseId ||
      !departmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if enrollment number already exists
    const existingEnrollment = await Student.findOne({
      where: { enrollmentNo },
    });
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "Enrollment number already exists",
      });
    }

    // Check if roll number already exists
    const existingRollNo = await Student.findOne({
      where: { rollNo },
    });
    if (existingRollNo) {
      return res.status(400).json({
        success: false,
        message: "Roll number already exists",
      });
    }

    // Verify user, department, and course exist
    const user = await User.findByPk(userId);
    const department = await Department.findByPk(departmentId);
    const course = await Course.findByPk(courseId);

    if (!user || !department || !course) {
      return res.status(404).json({
        success: false,
        message: "User, department, or course not found",
      });
    }

    // Create student
    const student = await Student.create({
      enrollmentNo,
      rollNo,
      phone,
      gender,
      dateOfBirth,
      address,
      semester,
      admissionYear,
      userId,
      courseId,
      departmentId,
    });

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create student",
      error: error.message,
    });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      enrollmentNo,
      rollNo,
      phone,
      gender,
      dateOfBirth,
      address,
      semester,
      admissionYear,
      courseId,
      departmentId,
    } = req.body;

    // Find student
    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Check if new enrollment number already exists
    if (enrollmentNo && enrollmentNo !== student.enrollmentNo) {
      const existingEnrollment = await Student.findOne({
        where: { enrollmentNo },
      });
      if (existingEnrollment) {
        return res.status(400).json({
          success: false,
          message: "Enrollment number already exists",
        });
      }
    }

    // Check if new roll number already exists
    if (rollNo && rollNo !== student.rollNo) {
      const existingRollNo = await Student.findOne({
        where: { rollNo },
      });
      if (existingRollNo) {
        return res.status(400).json({
          success: false,
          message: "Roll number already exists",
        });
      }
    }

    // Verify department and course exist (if being updated)
    if (departmentId && departmentId !== student.departmentId) {
      const department = await Department.findByPk(departmentId);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }
    }

    if (courseId && courseId !== student.courseId) {
      const course = await Course.findByPk(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: "Course not found",
        });
      }
    }

    // Update student
    await student.update({
      enrollmentNo: enrollmentNo || student.enrollmentNo,
      rollNo: rollNo || student.rollNo,
      phone: phone || student.phone,
      gender: gender || student.gender,
      dateOfBirth: dateOfBirth || student.dateOfBirth,
      address: address || student.address,
      semester: semester || student.semester,
      admissionYear: admissionYear || student.admissionYear,
      courseId: courseId || student.courseId,
      departmentId: departmentId || student.departmentId,
    });

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update student",
      error: error.message,
    });
  }
};

// Delete student
exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await student.destroy();

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete student",
      error: error.message,
    });
  }
};

// Get students by department
exports.getStudentsByDepartment = async (req, res) => {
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

    const students = await Student.findAll({
      where: { departmentId },
      include: [
        {
          model: User,
          attributes: ["fullName", "email"],
        },
        {
          model: Course,
          attributes: ["courseName"],
        },
      ],
      order: [["studentId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};

// Get students by course
exports.getStudentsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Verify course exists
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const students = await Student.findAll({
      where: { courseId },
      include: [
        {
          model: User,
          attributes: ["fullName", "email"],
        },
        {
          model: Department,
          attributes: ["departmentName"],
        },
      ],
      order: [["studentId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};

// Get students by semester
exports.getStudentsBySemester = async (req, res) => {
  try {
    const { semester } = req.params;

    const students = await Student.findAll({
      where: { semester },
      include: [
        {
          model: User,
          attributes: ["fullName", "email"],
        },
        {
          model: Department,
          attributes: ["departmentName"],
        },
        {
          model: Course,
          attributes: ["courseName"],
        },
      ],
      order: [["studentId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};
