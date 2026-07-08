const { Fee, Student } = require("../Models/index");
const { Op } = require("sequelize");

// Get all fees
exports.getAllFees = async (req, res) => {
  try {
    const fees = await Fee.findAll({
      include: {
        model: Student,
        attributes: ["enrollmentNo", "rollNo"],
      },
      order: [["feeId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Fees fetched successfully",
      data: fees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fees",
      error: error.message,
    });
  }
};

// Get fee by ID
exports.getFeeById = async (req, res) => {
  try {
    const { id } = req.params;

    const fee = await Fee.findByPk(id, {
      include: {
        model: Student,
        attributes: ["enrollmentNo", "rollNo"],
      },
    });

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fee record",
      error: error.message,
    });
  }
};

// Create fee record
exports.createFee = async (req, res) => {
  try {
    const { amount, paymentDate, paymentMethod, status, studentId } = req.body;

    // Validate required fields
    if (!amount || !studentId) {
      return res.status(400).json({
        success: false,
        message: "Amount and student ID are required",
      });
    }

    // Verify student exists
    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Validate payment method if provided
    if (paymentMethod && !["Cash", "UPI", "Card", "Net Banking"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Validate status if provided
    if (status && !["Paid", "Pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be Paid or Pending",
      });
    }

    // Create fee record
    const fee = await Fee.create({
      amount,
      paymentDate: paymentDate || null,
      paymentMethod: paymentMethod || null,
      status: status || "Pending",
      studentId,
    });

    res.status(201).json({
      success: true,
      message: "Fee record created successfully",
      data: fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create fee record",
      error: error.message,
    });
  }
};

// Update fee
exports.updateFee = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, paymentDate, paymentMethod, status, studentId } = req.body;

    // Find fee record
    const fee = await Fee.findByPk(id);
    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    // Validate payment method if provided
    if (paymentMethod && !["Cash", "UPI", "Card", "Net Banking"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Validate status if provided
    if (status && !["Paid", "Pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be Paid or Pending",
      });
    }

    // Verify student exists (if being updated)
    if (studentId && studentId !== fee.studentId) {
      const student = await Student.findByPk(studentId);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }
    }

    // Update fee
    await fee.update({
      amount: amount || fee.amount,
      paymentDate: paymentDate !== undefined ? paymentDate : fee.paymentDate,
      paymentMethod: paymentMethod || fee.paymentMethod,
      status: status || fee.status,
      studentId: studentId || fee.studentId,
    });

    res.status(200).json({
      success: true,
      message: "Fee record updated successfully",
      data: fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update fee record",
      error: error.message,
    });
  }
};

// Delete fee
exports.deleteFee = async (req, res) => {
  try {
    const { id } = req.params;

    const fee = await Fee.findByPk(id);
    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    await fee.destroy();

    res.status(200).json({
      success: true,
      message: "Fee record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete fee record",
      error: error.message,
    });
  }
};

// Get fees by student
exports.getFeesByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Verify student exists
    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const fees = await Fee.findAll({
      where: { studentId },
      order: [["feeId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fees",
      error: error.message,
    });
  }
};

// Get fees by status
exports.getFeesByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    // Validate status
    if (!["Paid", "Pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be Paid or Pending",
      });
    }

    const fees = await Fee.findAll({
      where: { status },
      include: {
        model: Student,
        attributes: ["enrollmentNo", "rollNo"],
      },
      order: [["feeId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fees",
      error: error.message,
    });
  }
};

// Mark fee as paid
exports.markFeeAsPaid = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentDate, paymentMethod } = req.body;

    // Find fee record
    const fee = await Fee.findByPk(id);
    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    // Validate payment method if provided
    if (paymentMethod && !["Cash", "UPI", "Card", "Net Banking"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Update fee
    await fee.update({
      status: "Paid",
      paymentDate: paymentDate || new Date().toISOString().split("T")[0],
      paymentMethod: paymentMethod || fee.paymentMethod,
    });

    res.status(200).json({
      success: true,
      message: "Fee marked as paid successfully",
      data: fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to mark fee as paid",
      error: error.message,
    });
  }
};

// Get fee statistics
exports.getFeeStatistics = async (req, res) => {
  try {
    const totalFees = await Fee.sum("amount");
    const paidFees = await Fee.sum("amount", {
      where: { status: "Paid" },
    });
    const pendingFees = await Fee.sum("amount", {
      where: { status: "Pending" },
    });

    const totalRecords = await Fee.count();
    const paidRecords = await Fee.count({
      where: { status: "Paid" },
    });
    const pendingRecords = await Fee.count({
      where: { status: "Pending" },
    });

    res.status(200).json({
      success: true,
      data: {
        totalFees: totalFees || 0,
        paidFees: paidFees || 0,
        pendingFees: pendingFees || 0,
        totalRecords,
        paidRecords,
        pendingRecords,
        paymentPercentage: totalRecords > 0 ? ((paidRecords / totalRecords) * 100).toFixed(2) : 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch fee statistics",
      error: error.message,
    });
  }
};

// Get overdue fees
exports.getOverdueFees = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const fees = await Fee.findAll({
      where: {
        status: "Pending",
        createdAt: {
          [Op.lt]: new Date(new Date().setDate(new Date().getDate() - 30)),
        },
      },
      include: {
        model: Student,
        attributes: ["enrollmentNo", "rollNo"],
      },
      order: [["feeId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch overdue fees",
      error: error.message,
    });
  }
};
