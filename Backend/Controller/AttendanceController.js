const { Attendance, Student, Subject } = require("../Models/index");
const { Op } = require("sequelize");

// Get all attendance records
exports.getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findAll({
      include: [
        {
          model: Student,
          attributes: ["enrollmentNo", "rollNo"],
        },
        {
          model: Subject,
          attributes: ["subjectName", "subjectCode"],
        },
      ],
      order: [["attendanceId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Attendance records fetched successfully",
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records",
      error: error.message,
    });
  }
};

// Get attendance by ID
exports.getAttendanceById = async (req, res) => {
  try {
    const { id } = req.params;

    const attendance = await Attendance.findByPk(id, {
      include: [
        {
          model: Student,
          attributes: ["enrollmentNo", "rollNo"],
        },
        {
          model: Subject,
          attributes: ["subjectName", "subjectCode"],
        },
      ],
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance record",
      error: error.message,
    });
  }
};

// Mark attendance
exports.markAttendance = async (req, res) => {
  try {
    const { date, status, studentId, subjectId } = req.body;

    // Validate required fields
    if (!date || !status || !studentId || !subjectId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Validate status
    if (!["Present", "Absent", "Leave"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be Present, Absent, or Leave",
      });
    }

    // Verify student and subject exist
    const student = await Student.findByPk(studentId);
    const subject = await Subject.findByPk(subjectId);

    if (!student || !subject) {
      return res.status(404).json({
        success: false,
        message: "Student or subject not found",
      });
    }

    // Check if attendance already marked for this date
    const existingAttendance = await Attendance.findOne({
      where: { date, studentId, subjectId },
    });

    if (existingAttendance) {
      // Update existing record
      await existingAttendance.update({ status });

      return res.status(200).json({
        success: true,
        message: "Attendance updated successfully",
        data: existingAttendance,
      });
    }

    // Create new attendance record
    const attendance = await Attendance.create({
      date,
      status,
      studentId,
      subjectId,
    });

    res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to mark attendance",
      error: error.message,
    });
  }
};

// Update attendance
exports.updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, status, studentId, subjectId } = req.body;

    // Find attendance
    const attendance = await Attendance.findByPk(id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    // Validate status if provided
    if (status && !["Present", "Absent", "Leave"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be Present, Absent, or Leave",
      });
    }

    // Verify student and subject exist (if being updated)
    if (studentId && studentId !== attendance.studentId) {
      const student = await Student.findByPk(studentId);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }
    }

    if (subjectId && subjectId !== attendance.subjectId) {
      const subject = await Subject.findByPk(subjectId);
      if (!subject) {
        return res.status(404).json({
          success: false,
          message: "Subject not found",
        });
      }
    }

    // Update attendance
    await attendance.update({
      date: date || attendance.date,
      status: status || attendance.status,
      studentId: studentId || attendance.studentId,
      subjectId: subjectId || attendance.subjectId,
    });

    res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update attendance",
      error: error.message,
    });
  }
};

// Delete attendance
exports.deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const attendance = await Attendance.findByPk(id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    await attendance.destroy();

    res.status(200).json({
      success: true,
      message: "Attendance record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete attendance record",
      error: error.message,
    });
  }
};

// Get attendance by student
exports.getAttendanceByStudent = async (req, res) => {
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

    const attendance = await Attendance.findAll({
      where: { studentId },
      include: {
        model: Subject,
        attributes: ["subjectName", "subjectCode"],
      },
      order: [["date", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records",
      error: error.message,
    });
  }
};

// Get attendance by subject
exports.getAttendanceBySubject = async (req, res) => {
  try {
    const { subjectId } = req.params;

    // Verify subject exists
    const subject = await Subject.findByPk(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    const attendance = await Attendance.findAll({
      where: { subjectId },
      include: {
        model: Student,
        attributes: ["enrollmentNo", "rollNo"],
      },
      order: [["date", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records",
      error: error.message,
    });
  }
};

// Get attendance by date range
exports.getAttendanceByDateRange = async (req, res) => {
  try {
    const { startDate, endDate, studentId, subjectId } = req.query;

    const where = {};

    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate],
      };
    }

    if (studentId) {
      where.studentId = studentId;
    }

    if (subjectId) {
      where.subjectId = subjectId;
    }

    const attendance = await Attendance.findAll({
      where,
      include: [
        {
          model: Student,
          attributes: ["enrollmentNo", "rollNo"],
        },
        {
          model: Subject,
          attributes: ["subjectName", "subjectCode"],
        },
      ],
      order: [["date", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records",
      error: error.message,
    });
  }
};

// Get attendance percentage for a student
exports.getAttendancePercentage = async (req, res) => {
  try {
    const { studentId, subjectId } = req.params;

    // Verify student and subject exist
    const student = await Student.findByPk(studentId);
    const subject = await Subject.findByPk(subjectId);

    if (!student || !subject) {
      return res.status(404).json({
        success: false,
        message: "Student or subject not found",
      });
    }

    const records = await Attendance.findAll({
      where: { studentId, subjectId },
    });

    const totalClasses = records.length;
    const presentClasses = records.filter((r) => r.status === "Present").length;
    const percentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        totalClasses,
        presentClasses,
        absentClasses: records.filter((r) => r.status === "Absent").length,
        leaveClasses: records.filter((r) => r.status === "Leave").length,
        percentage: percentage.toFixed(2),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to calculate attendance percentage",
      error: error.message,
    });
  }
};

exports.getAttendanceStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [totalRecords, presentRecords, presentToday, absentToday, lateToday] = await Promise.all([
      Attendance.count(),
      Attendance.count({ where: { status: "Present" } }),
      Attendance.count({ where: { date: today, status: "Present" } }),
      Attendance.count({ where: { date: today, status: "Absent" } }),
      Attendance.count({ where: { date: today, status: "Leave" } }),
    ]);

    res.status(200).json({
      overallRate: totalRecords > 0 ? Number(((presentRecords / totalRecords) * 100).toFixed(2)) : 0,
      presentToday,
      absentToday,
      lateToday,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance statistics",
      error: error.message,
    });
  }
};
