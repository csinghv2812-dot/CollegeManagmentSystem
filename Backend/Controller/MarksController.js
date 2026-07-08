const { Marks, Student, Subject } = require("../Models/index");

// Get all marks
exports.getAllMarks = async (req, res) => {
  try {
    const marks = await Marks.findAll({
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
      order: [["marksId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Marks fetched successfully",
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch marks",
      error: error.message,
    });
  }
};

// Get marks by ID
exports.getMarksById = async (req, res) => {
  try {
    const { id } = req.params;

    const marks = await Marks.findByPk(id, {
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

    if (!marks) {
      return res.status(404).json({
        success: false,
        message: "Marks record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch marks",
      error: error.message,
    });
  }
};

// Create marks record
exports.createMarks = async (req, res) => {
  try {
    const { examType, totalMarks, obtainedMarks, grade, studentId, subjectId } = req.body;

    // Validate required fields
    if (!examType || totalMarks === undefined || obtainedMarks === undefined || !studentId || !subjectId) {
      return res.status(400).json({
        success: false,
        message: "All required fields are required",
      });
    }

    // Validate exam type
    if (!["Mid Semester", "End Semester", "Practical", "Assignment"].includes(examType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam type",
      });
    }

    // Validate marks
    if (obtainedMarks > totalMarks) {
      return res.status(400).json({
        success: false,
        message: "Obtained marks cannot be greater than total marks",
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

    // Create marks record
    const marks = await Marks.create({
      examType,
      totalMarks,
      obtainedMarks,
      grade: grade || null,
      studentId,
      subjectId,
    });

    res.status(201).json({
      success: true,
      message: "Marks record created successfully",
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create marks record",
      error: error.message,
    });
  }
};

// Update marks
exports.updateMarks = async (req, res) => {
  try {
    const { id } = req.params;
    const { examType, totalMarks, obtainedMarks, grade, studentId, subjectId } = req.body;

    // Find marks record
    const marks = await Marks.findByPk(id);
    if (!marks) {
      return res.status(404).json({
        success: false,
        message: "Marks record not found",
      });
    }

    // Validate exam type if provided
    if (examType && !["Mid Semester", "End Semester", "Practical", "Assignment"].includes(examType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam type",
      });
    }

    // Validate marks if provided
    const newObtainedMarks = obtainedMarks || marks.obtainedMarks;
    const newTotalMarks = totalMarks || marks.totalMarks;

    if (newObtainedMarks > newTotalMarks) {
      return res.status(400).json({
        success: false,
        message: "Obtained marks cannot be greater than total marks",
      });
    }

    // Verify student and subject exist (if being updated)
    if (studentId && studentId !== marks.studentId) {
      const student = await Student.findByPk(studentId);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }
    }

    if (subjectId && subjectId !== marks.subjectId) {
      const subject = await Subject.findByPk(subjectId);
      if (!subject) {
        return res.status(404).json({
          success: false,
          message: "Subject not found",
        });
      }
    }

    // Update marks
    await marks.update({
      examType: examType || marks.examType,
      totalMarks: totalMarks || marks.totalMarks,
      obtainedMarks: obtainedMarks || marks.obtainedMarks,
      grade: grade !== undefined ? grade : marks.grade,
      studentId: studentId || marks.studentId,
      subjectId: subjectId || marks.subjectId,
    });

    res.status(200).json({
      success: true,
      message: "Marks record updated successfully",
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update marks record",
      error: error.message,
    });
  }
};

// Delete marks
exports.deleteMarks = async (req, res) => {
  try {
    const { id } = req.params;

    const marks = await Marks.findByPk(id);
    if (!marks) {
      return res.status(404).json({
        success: false,
        message: "Marks record not found",
      });
    }

    await marks.destroy();

    res.status(200).json({
      success: true,
      message: "Marks record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete marks record",
      error: error.message,
    });
  }
};

// Get marks by student
exports.getMarksByStudent = async (req, res) => {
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

    const marks = await Marks.findAll({
      where: { studentId },
      include: {
        model: Subject,
        attributes: ["subjectName", "subjectCode"],
      },
      order: [["marksId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch marks",
      error: error.message,
    });
  }
};

// Get marks by subject
exports.getMarksBySubject = async (req, res) => {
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

    const marks = await Marks.findAll({
      where: { subjectId },
      include: {
        model: Student,
        attributes: ["enrollmentNo", "rollNo"],
      },
      order: [["marksId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch marks",
      error: error.message,
    });
  }
};

// Get marks by exam type
exports.getMarksByExamType = async (req, res) => {
  try {
    const { examType } = req.params;

    // Validate exam type
    if (!["Mid Semester", "End Semester", "Practical", "Assignment"].includes(examType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam type",
      });
    }

    const marks = await Marks.findAll({
      where: { examType },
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
      order: [["marksId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch marks",
      error: error.message,
    });
  }
};

// Get student performance summary
exports.getStudentPerformance = async (req, res) => {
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

    const marks = await Marks.findAll({
      where: { studentId },
      include: {
        model: Subject,
        attributes: ["subjectName", "subjectCode"],
      },
    });

    if (marks.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          studentId,
          averageMarks: 0,
          totalMarks: 0,
          examCount: 0,
        },
      });
    }

    const totalMarksObtained = marks.reduce((sum, m) => sum + m.obtainedMarks, 0);
    const totalMaxMarks = marks.reduce((sum, m) => sum + m.totalMarks, 0);
    const averageMarks = (totalMarksObtained / totalMaxMarks) * 100;

    res.status(200).json({
      success: true,
      data: {
        studentId,
        averageMarks: averageMarks.toFixed(2),
        totalMarksObtained,
        totalMaxMarks,
        examCount: marks.length,
        marksBySubject: marks,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch student performance",
      error: error.message,
    });
  }
};
