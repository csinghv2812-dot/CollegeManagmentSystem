const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const Student = require("./StudentModel");
const Subject = require("./SubjectModel");

const Marks = sequelize.define(
  "Marks",
  {
    marksId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    examType: {
      type: DataTypes.ENUM("Mid Semester", "End Semester", "Practical", "Assignment"),
      allowNull: false,
    },

    totalMarks: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    obtainedMarks: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    grade: {
      type: DataTypes.STRING,
      allowNull: true,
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
    tableName: "marks",
    timestamps: true,
  }
);

module.exports = Marks;