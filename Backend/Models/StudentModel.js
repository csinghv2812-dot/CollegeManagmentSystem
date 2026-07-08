const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const User = require("./UserModel");
const Course = require("./CourseModel");
const Department = require("./DepartmentModel");

const Student = sequelize.define(
  "Student",
  {
    studentId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    enrollmentNo: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    rollNo: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    gender: {
      type: DataTypes.ENUM("Male", "Female", "Other"),
      allowNull: false,
    },

    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    semester: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    admissionYear: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "userId",
      },
    },

    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Course,
        key: "courseId",
      },
    },

    departmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Department,
        key: "departmentId",
      },
    },
  },
  {
    tableName: "students",
    timestamps: true,
  }
);

module.exports = Student;