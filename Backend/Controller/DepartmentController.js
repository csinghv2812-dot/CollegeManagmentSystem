const { Department } = require("../Models/index");

// Get all departments
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.findAll({
      order: [["departmentId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Departments fetched successfully",
      data: departments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
      error: error.message,
    });
  }
};

// Get department by ID
exports.getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findByPk(id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch department",
      error: error.message,
    });
  }
};

// Create a new department
exports.createDepartment = async (req, res) => {
  try {
    const { departmentName, departmentCode, hodName, description } = req.body;

    // Validate required fields
    if (!departmentName || !departmentCode || !hodName) {
      return res.status(400).json({
        success: false,
        message: "Department name, code, and HOD name are required",
      });
    }

    // Check if department code already exists
    const existingDept = await Department.findOne({
      where: { departmentCode },
    });

    if (existingDept) {
      return res.status(400).json({
        success: false,
        message: "Department code already exists",
      });
    }

    // Create department
    const department = await Department.create({
      departmentName,
      departmentCode,
      hodName,
      description: description || null,
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create department",
      error: error.message,
    });
  }
};

// Update department
exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { departmentName, departmentCode, hodName, description } = req.body;

    // Find department
    const department = await Department.findByPk(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // Check if new department code already exists (if being changed)
    if (departmentCode && departmentCode !== department.departmentCode) {
      const existingDept = await Department.findOne({
        where: { departmentCode },
      });

      if (existingDept) {
        return res.status(400).json({
          success: false,
          message: "Department code already exists",
        });
      }
    }

    // Update department
    await department.update({
      departmentName: departmentName || department.departmentName,
      departmentCode: departmentCode || department.departmentCode,
      hodName: hodName || department.hodName,
      description: description !== undefined ? description : department.description,
    });

    res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update department",
      error: error.message,
    });
  }
};

// Delete department
exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findByPk(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    await department.destroy();

    res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete department",
      error: error.message,
    });
  }
};

// Get department by code
exports.getDepartmentByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const department = await Department.findOne({
      where: { departmentCode: code },
    });

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch department",
      error: error.message,
    });
  }
};
