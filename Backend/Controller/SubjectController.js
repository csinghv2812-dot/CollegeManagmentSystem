const { Subject, Course, Faculty, User } = require("../Models/index");

// Get all subjects
exports.getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.findAll({
      include: [
        {
          model: Course,
          attributes: ["courseName"],
        },
        {
          model: Faculty,
          attributes: ["employeeId"],
          include: {
            model: User,
            attributes: ["fullName"],
          },
        },
      ],
      order: [["subjectId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      message: "Subjects fetched successfully",
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subjects",
      error: error.message,
    });
  }
};

// Get subject by ID
exports.getSubjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const subject = await Subject.findByPk(id, {
      include: [
        {
          model: Course,
          attributes: ["courseName"],
        },
        {
          model: Faculty,
          attributes: ["employeeId"],
          include: {
            model: User,
            attributes: ["fullName"],
          },
        },
      ],
    });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    res.status(200).json({
      success: true,
      data: subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subject",
      error: error.message,
    });
  }
};

// Create a new subject
exports.createSubject = async (req, res) => {
  try {
    const { subjectName, subjectCode, semester, credits, courseId, facultyId } = req.body;

    // Validate required fields
    if (!subjectName || !subjectCode || !semester || !courseId || !facultyId) {
      return res.status(400).json({
        success: false,
        message: "All required fields are required",
      });
    }

    // Check if subject code already exists
    const existingSubject = await Subject.findOne({
      where: { subjectCode },
    });
    if (existingSubject) {
      return res.status(400).json({
        success: false,
        message: "Subject code already exists",
      });
    }

    // Verify course and faculty exist
    const course = await Course.findByPk(courseId);
    const faculty = await Faculty.findByPk(facultyId);

    if (!course || !faculty) {
      return res.status(404).json({
        success: false,
        message: "Course or faculty not found",
      });
    }

    // Create subject
    const subject = await Subject.create({
      subjectName,
      subjectCode,
      semester,
      credits: credits || 4,
      courseId,
      facultyId,
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create subject",
      error: error.message,
    });
  }
};

// Update subject
exports.updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { subjectName, subjectCode, semester, credits, courseId, facultyId } = req.body;

    // Find subject
    const subject = await Subject.findByPk(id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    // Check if new subject code already exists
    if (subjectCode && subjectCode !== subject.subjectCode) {
      const existingSubject = await Subject.findOne({
        where: { subjectCode },
      });
      if (existingSubject) {
        return res.status(400).json({
          success: false,
          message: "Subject code already exists",
        });
      }
    }

    // Verify course and faculty exist (if being updated)
    if (courseId && courseId !== subject.courseId) {
      const course = await Course.findByPk(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: "Course not found",
        });
      }
    }

    if (facultyId && facultyId !== subject.facultyId) {
      const faculty = await Faculty.findByPk(facultyId);
      if (!faculty) {
        return res.status(404).json({
          success: false,
          message: "Faculty not found",
        });
      }
    }

    // Update subject
    await subject.update({
      subjectName: subjectName || subject.subjectName,
      subjectCode: subjectCode || subject.subjectCode,
      semester: semester || subject.semester,
      credits: credits || subject.credits,
      courseId: courseId || subject.courseId,
      facultyId: facultyId || subject.facultyId,
    });

    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update subject",
      error: error.message,
    });
  }
};

// Delete subject
exports.deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const subject = await Subject.findByPk(id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    await subject.destroy();

    res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete subject",
      error: error.message,
    });
  }
};

// Get subjects by course
exports.getSubjectsByCourse = async (req, res) => {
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

    const subjects = await Subject.findAll({
      where: { courseId },
      include: [
        {
          model: Faculty,
          attributes: ["employeeId"],
          include: {
            model: User,
            attributes: ["fullName"],
          },
        },
      ],
      order: [["semester", "ASC"]],
    });

    res.status(200).json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subjects",
      error: error.message,
    });
  }
};

// Get subjects by semester
exports.getSubjectsBySemester = async (req, res) => {
  try {
    const { semester } = req.params;

    const subjects = await Subject.findAll({
      where: { semester },
      include: [
        {
          model: Course,
          attributes: ["courseName"],
        },
        {
          model: Faculty,
          attributes: ["employeeId"],
          include: {
            model: User,
            attributes: ["fullName"],
          },
        },
      ],
      order: [["subjectId", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subjects",
      error: error.message,
    });
  }
};

// Get subjects by faculty
exports.getSubjectsByFaculty = async (req, res) => {
  try {
    const { facultyId } = req.params;

    // Verify faculty exists
    const faculty = await Faculty.findByPk(facultyId);
    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    const subjects = await Subject.findAll({
      where: { facultyId },
      include: [
        {
          model: Course,
          attributes: ["courseName"],
        },
      ],
      order: [["semester", "ASC"]],
    });

    res.status(200).json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subjects",
      error: error.message,
    });
  }
};
