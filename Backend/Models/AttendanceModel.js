const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const Student = require("./StudentModel");
const Subject = require("./SubjectModel");

const Attendance = sequelize.define(
  "Attendance",
  {
    attendanceId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM("Present", "Absent", "Leave"),
      allowNull: false,
    },

    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Student,
        key: "studentId",
      },
    },

    subjectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Subject,
        key: "subjectId",
      },
    },
  },
  {
    tableName: "attendance",
    timestamps: true,
  }
);

module.exports = Attendance;