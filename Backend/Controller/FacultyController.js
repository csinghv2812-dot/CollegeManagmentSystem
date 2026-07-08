const { Faculty, User, Department } = require("../Models/index");

// Get all faculty
exports.getAllFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findAll({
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
      order: [["facultyId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Faculty fetched successfully",
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty",
      error: error.message,
    });
  }
};

// Get faculty by ID
exports.getFacultyById = async (req, res) => {
  try {
    const { id } = req.params;

    const faculty = await Faculty.findByPk(id, {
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
    });

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    res.status(200).json({
      success: true,
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty",
      error: error.message,
    });
  }
};

// Create a new faculty
exports.createFaculty = async (req, res) => {
  try {
    const {
      employeeId,
      designation,
      qualification,
      specialization,
      experience,
      phone,
      gender,
      dateOfJoining,
      userId,
      departmentId,
    } = req.body;

    // Validate required fields
    if (
      !employeeId ||
      !designation ||
      !qualification ||
      !experience ||
      !phone ||
      !gender ||
      !dateOfJoining ||
      !userId ||
      !departmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields are required",
      });
    }

    // Check if employee ID already exists
    const existingEmployee = await Faculty.findOne({
      where: { employeeId },
    });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    // Verify user and department exist
    const user = await User.findByPk(userId);
    const department = await Department.findByPk(departmentId);

    if (!user || !department) {
      return res.status(404).json({
        success: false,
        message: "User or department not found",
      });
    }

    // Create faculty
    const faculty = await Faculty.create({
      employeeId,
      designation,
      qualification,
      specialization: specialization || null,
      experience,
      phone,
      gender,
      dateOfJoining,
      userId,
      departmentId,
    });

    res.status(201).json({
      success: true,
      message: "Faculty created successfully",
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create faculty",
      error: error.message,
    });
  }
};

// Update faculty
exports.updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      employeeId,
      designation,
      qualification,
      specialization,
      experience,
      phone,
      gender,
      dateOfJoining,
      departmentId,
    } = req.body;

    // Find faculty
    const faculty = await Faculty.findByPk(id);
    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    // Check if new employee ID already exists
    if (employeeId && employeeId !== faculty.employeeId) {
      const existingEmployee = await Faculty.findOne({
        where: { employeeId },
      });
      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: "Employee ID already exists",
        });
      }
    }

    // Verify department exists (if being updated)
    if (departmentId && departmentId !== faculty.departmentId) {
      const department = await Department.findByPk(departmentId);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }
    }

    // Update faculty
    await faculty.update({
      employeeId: employeeId || faculty.employeeId,
      designation: designation || faculty.designation,
      qualification: qualification || faculty.qualification,
      specialization: specialization !== undefined ? specialization : faculty.specialization,
      experience: experience || faculty.experience,
      phone: phone || faculty.phone,
      gender: gender || faculty.gender,
      dateOfJoining: dateOfJoining || faculty.dateOfJoining,
      departmentId: departmentId || faculty.departmentId,
    });

    res.status(200).json({
      success: true,
      message: "Faculty updated successfully",
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update faculty",
      error: error.message,
    });
  }
};

// Delete faculty
exports.deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;

    const faculty = await Faculty.findByPk(id);
    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    await faculty.destroy();

    res.status(200).json({
      success: true,
      message: "Faculty deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete faculty",
      error: error.message,
    });
  }
};

// Get faculty by department
exports.getFacultyByDepartment = async (req, res) => {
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

    const faculty = await Faculty.findAll({
      where: { departmentId },
      include: [
        {
          model: User,
          attributes: ["fullName", "email"],
        },
      ],
      order: [["facultyId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty",
      error: error.message,
    });
  }
};

// Get faculty by designation
exports.getFacultyByDesignation = async (req, res) => {
  try {
    const { designation } = req.params;

    const faculty = await Faculty.findAll({
      where: { designation },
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
      order: [["facultyId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty",
      error: error.message,
    });
  }
};
