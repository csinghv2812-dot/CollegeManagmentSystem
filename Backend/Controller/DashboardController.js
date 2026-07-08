const { Attendance, Course, Department, Faculty, Fee, Marks, Student, Subject } = require("../Models/index");

const percent = (part, total) => (total > 0 ? Number(((part / total) * 100).toFixed(2)) : 0);

exports.getAdminStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalFaculty,
      totalDepartments,
      totalCourses,
      totalSubjects,
      totalAttendance,
      presentAttendance,
      pendingFees,
      totalRevenue,
    ] = await Promise.all([
      Student.count(),
      Faculty.count(),
      Department.count(),
      Course.count(),
      Subject.count(),
      Attendance.count(),
      Attendance.count({ where: { status: "Present" } }),
      Fee.sum("amount", { where: { status: "Pending" } }),
      Fee.sum("amount", { where: { status: "Paid" } }),
    ]);

    res.status(200).json({
      totalStudents,
      totalFaculty,
      totalDepartments,
      totalCourses,
      totalSubjects,
      attendanceRate: percent(presentAttendance, totalAttendance),
      pendingFees: Number(pendingFees || 0),
      totalRevenue: Number(totalRevenue || 0),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch admin dashboard stats",
      error: error.message,
    });
  }
};

exports.getFacultyStats = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ where: { userId: req.user.userId } });
    const subjectWhere = faculty ? { facultyId: faculty.facultyId } : {};
    const subjects = await Subject.findAll({ where: subjectWhere, attributes: ["subjectId"] });
    const subjectIds = subjects.map((subject) => subject.subjectId);
    const attendanceWhere = subjectIds.length > 0 ? { subjectId: subjectIds } : {};

    const [subjectCount, studentCount, totalAttendance, presentAttendance] = await Promise.all([
      Subject.count({ where: subjectWhere }),
      Student.count(),
      Attendance.count({ where: attendanceWhere }),
      Attendance.count({ where: { ...attendanceWhere, status: "Present" } }),
    ]);

    res.status(200).json({
      subjectCount,
      studentCount,
      classesToday: 0,
      attendanceRate: percent(presentAttendance, totalAttendance),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty dashboard stats",
      error: error.message,
    });
  }
};

exports.getStudentStats = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(200).json({
        attendanceRate: 0,
        avgScore: 0,
        cgpa: 0,
        pendingFees: 0,
      });
    }

    const [attendance, marks, pendingFees] = await Promise.all([
      Attendance.findAll({ where: { studentId: student.studentId } }),
      Marks.findAll({ where: { studentId: student.studentId } }),
      Fee.sum("amount", { where: { studentId: student.studentId, status: "Pending" } }),
    ]);

    const presentClasses = attendance.filter((record) => record.status === "Present").length;
    const totalObtained = marks.reduce((sum, record) => sum + Number(record.obtainedMarks || 0), 0);
    const totalMarks = marks.reduce((sum, record) => sum + Number(record.totalMarks || 0), 0);
    const avgScore = percent(totalObtained, totalMarks);

    res.status(200).json({
      attendanceRate: percent(presentClasses, attendance.length),
      avgScore,
      cgpa: Number(((avgScore / 100) * 10).toFixed(2)),
      pendingFees: Number(pendingFees || 0),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch student dashboard stats",
      error: error.message,
    });
  }
};
