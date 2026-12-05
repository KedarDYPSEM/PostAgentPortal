const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema(
  {
    accountNo: {
      type: String,
      required: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    scheme: {
      type: String,
      default: "RD",
      trim: true,
    },
    monthlyAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    monthsPaid: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    principalAmount: {
      type: Number,
      default: 0,
    },
    expectedFine: {
      type: Number,
      default: 0,
    },
    fineCollected: {
      type: Number,
      default: 0,
    },
    waivedFine: {
      type: Number,
      default: 0,
    },
    fineWaived: {
      type: Boolean,
      default: false,
    },
    amountReceived: {
      type: Number,
      required: true,
      default: 0,
    },
    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Agent Paid"],
      default: "Cash",
    },
    upiAccount: {
      type: String,
      default: "",
      trim: true,
    },
    collectedBy: {
      type: String,
      default: "",
      trim: true,
    },
    customerSettled: {
      type: Boolean,
      default: true,
    },
    settledAt: {
      type: Date,
      default: null,
    },
    settledMode: {
      type: String,
      enum: ["", "Cash", "UPI"],
      default: "",
    },
    settledUpiAccount: {
      type: String,
      default: "",
      trim: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    monthsList: {
      type: [String],
      required: true,
    },
    collectionCycle: {
      type: String, // e.g. "2026-06" representing the year-month of collection
      required: true,
      trim: true,
    },
    collectedAt: {
      type: Date,
      default: Date.now,
    },
    prevPaidMonths: {
      type: Number,
      default: null,
    },
    prevTotalAmount: {
      type: Number,
      default: null,
    },
    prevDueDate: {
      type: Date,
      default: null,
    },
    prevStatus: {
      type: String,
      default: "Running",
    },
  },
  { timestamps: true }
);

// Unique index to prevent duplicate collections for the same account in the same monthly cycle
collectionSchema.index({ accountNo: 1, collectionCycle: 1 }, { unique: true });

module.exports = mongoose.model("Collection", collectionSchema);
