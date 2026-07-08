const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const Course = require("./CourseModel");
const Faculty = require("./FacultyModel");

const Subject = sequelize.define(
  "Subject",
  {
    subjectId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    subjectName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    subjectCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    semester: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    credits: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 4,
    },

    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Course,
        key: "courseId",
      },
    },

    facultyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Faculty,
        key: "facultyId",
      },
    },
  },
  {
    tableName: "subjects",
    timestamps: true,
  }
);

module.exports = Subject;