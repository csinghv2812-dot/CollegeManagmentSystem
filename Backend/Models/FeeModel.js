const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db");

const Student = require("./StudentModel");

const Fee = sequelize.define(
  "Fee",
  {
    feeId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    paymentDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },

    paymentMethod: {
      type: DataTypes.ENUM("Cash", "UPI", "Card", "Net Banking"),
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("Paid", "Pending"),
      defaultValue: "Pending",
    },

    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Student,
        key: "studentId",
      },
    },
  },
  {
    tableName: "fees",
    timestamps: true,
  }
);

module.exports = Fee;