const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const User = require("./UserModel");
const Department = require("./DepartmentModel");

const Faculty = sequelize.define(
  "Faculty",
  {
    facultyId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    employeeId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    designation: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    qualification: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    specialization: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: "Experience in years",
    },

    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    gender: {
      type: DataTypes.ENUM("Male", "Female", "Other"),
      allowNull: false,
    },

    dateOfJoining: {
      type: DataTypes.DATEONLY,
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
    tableName: "faculty",
    timestamps: true,
  }
);

module.exports = Faculty;