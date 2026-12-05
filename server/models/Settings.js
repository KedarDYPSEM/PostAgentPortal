const mongoose = require("mongoose");

const rdTypeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    fineType: {
      type: String,
      enum: ["percentage", "fixed", "none"],
      default: "percentage",
    },
    fineValue: {
      type: Number,
      default: 1,
      min: 0,
    },
    defaultDurationMonths: {
      type: Number,
      default: 60,
      min: 1,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
    },
    agentName: {
      type: String,
      default: "Manoj Kumar Mishra",
      trim: true,
    },
    agentPhoto: {
      type: String,
      default: "/father.jpg",
      trim: true,
    },
    agentId: {
      type: String,
      default: "MIG -0008153",
      trim: true,
    },
    agentRoleLabel: {
      type: String,
      default: "Authorized India Post Agent",
      trim: true,
    },
    agentYears: {
      type: String,
      default: "20+",
      trim: true,
    },
    agentExperienceTitle: {
      type: String,
      default: "Over 20 Years of Trusted Service",
      trim: true,
    },
    agentQuote: {
      type: String,
      default:
        '"My duty as your post office agent is to keep your savings safe and growing. For over 20 years, I have helped families save money, handle all paperwork, and collect monthly deposits from their doorstep."',
      trim: true,
    },
    officeTimings: {
      type: String,
      default: "Mon - Sat: 10:00 AM - 4:00 PM",
      trim: true,
    },
    contactPhone: {
      type: String,
      default: "+91 9451143203",
      trim: true,
    },
    officeAddress: {
      type: String,
      default: "Head Post Office, Pratapgarh, Uttar Pradesh, 230001",
      trim: true,
    },
    collectors: {
      type: [String],
      default: ["Manoj Mishra", "Namrata", "Vaibhav"],
    },
    upiAccounts: {
      type: [String],
      default: ["Primary UPI", "GPay", "PhonePe", "Paytm"],
    },
    rdTypes: {
      type: [rdTypeSchema],
      default: [
        {
          code: "RD",
          name: "Post RD",
          fineType: "percentage",
          fineValue: 1,
          defaultDurationMonths: 60,
          active: true,
        },
        {
          code: "SSY",
          name: "Sukanya Yojana",
          fineType: "fixed",
          fineValue: 50,
          defaultDurationMonths: 180,
          active: true,
        },
        {
          code: "MIS",
          name: "Monthly Income Scheme",
          fineType: "percentage",
          fineValue: 1,
          defaultDurationMonths: 60,
          active: true,
        },
        {
          code: "FD",
          name: "Fixed Deposit (TD)",
          fineType: "none",
          fineValue: 0,
          defaultDurationMonths: 60,
          active: true,
        },
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", settingsSchema);
