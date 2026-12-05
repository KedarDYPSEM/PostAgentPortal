const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true, // This is the HPO Account Number
    },

    mobileNumber: {
      type: String,
      default: "",
      trim: true, // Customer's contact / WhatsApp number
    },

    scheme: {
      type: String,
      default: "RD",
      trim: true,
    },

    monthlyAmount: {
      type: Number,
      default: 0,
    },

    paidMonths: {
      type: Number,
      default: 0,
    },

    durationMonths: {
      type: Number,
      default: 60,
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    startDate: {
      type: Date,
      default: null,
    },

    dueDate: {
      type: Date,
    },

    maturityDate: {
      type: Date,
    },

    status: {
      type: String,
      default: "Running",
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
