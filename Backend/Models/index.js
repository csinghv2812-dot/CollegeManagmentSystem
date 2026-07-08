const User = require("./UserModel");
const Department = require("./DepartmentModel");
const Course = require("./CourseModel");
const Student = require("./StudentModel");
const Faculty = require("./FacultyModel");
const Subject = require("./SubjectModel");
const Attendance = require("./AttendanceModel");
const Marks = require("./MarksModel");
const Fee = require("./FeeModel");

// ==========================
// User Relationships
// ==========================

User.hasOne(Student, {
  foreignKey: "userId",
  onDelete: "CASCADE",
});

Student.belongsTo(User, {
  foreignKey: "userId",
});

User.hasOne(Faculty, {
  foreignKey: "userId",
  onDelete: "CASCADE",
});

Faculty.belongsTo(User, {
  foreignKey: "userId",
});

// ==========================
// Department Relationships
// ==========================

Department.hasMany(Course, {
  foreignKey: "departmentId",
});

Course.belongsTo(Department, {
  foreignKey: "departmentId",
});

Department.hasMany(Student, {
  foreignKey: "departmentId",
});

Student.belongsTo(Department, {
  foreignKey: "departmentId",
});

Department.hasMany(Faculty, {
  foreignKey: "departmentId",
});

Faculty.belongsTo(Department, {
  foreignKey: "departmentId",
});

// ==========================
// Course Relationships
// ==========================

Course.hasMany(Student, {
  foreignKey: "courseId",
});

Student.belongsTo(Course, {
  foreignKey: "courseId",
});

Course.hasMany(Subject, {
  foreignKey: "courseId",
});

Subject.belongsTo(Course, {
  foreignKey: "courseId",
});

// ==========================
// Faculty Relationships
// ==========================

Faculty.hasMany(Subject, {
  foreignKey: "facultyId",
});

Subject.belongsTo(Faculty, {
  foreignKey: "facultyId",
});

// ==========================
// Student Relationships
// ==========================

Student.hasMany(Attendance, {
  foreignKey: "studentId",
});

Attendance.belongsTo(Student, {
  foreignKey: "studentId",
});

Student.hasMany(Marks, {
  foreignKey: "studentId",
});

Marks.belongsTo(Student, {
  foreignKey: "studentId",
});

Student.hasMany(Fee, {
  foreignKey: "studentId",
});

Fee.belongsTo(Student, {
  foreignKey: "studentId",
});

// ==========================
// Subject Relationships
// ==========================

Subject.hasMany(Attendance, {
  foreignKey: "subjectId",
});

Attendance.belongsTo(Subject, {
  foreignKey: "subjectId",
});

Subject.hasMany(Marks, {
  foreignKey: "subjectId",
});

Marks.belongsTo(Subject, {
  foreignKey: "subjectId",
});

module.exports = {
  User,
  Department,
  Course,
  Student,
  Faculty,
  Subject,
  Attendance,
  Marks,
  Fee,
};