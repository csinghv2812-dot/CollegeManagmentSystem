const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const Department = sequelize.define(
  "Department",
  {
    departmentId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    departmentName: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    departmentCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    hodName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "departments",
    timestamps: true,
  }
);

module.exports = Department;