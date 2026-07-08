const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");
const Department = require("./DepartmentModel");

const Course = sequelize.define(
  "Course",
  {
    courseId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    courseName: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    courseCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: "Duration in years",
    },

    totalSemesters: {
      type: DataTypes.INTEGER,
      allowNull: false,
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
    tableName: "courses",
    timestamps: true,
  }
);

module.exports = Course;