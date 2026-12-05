const mongoose = require("mongoose");

const linkedAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    accountNo: {
      type: String,
      required: true,
      trim: true,
    },
    verifiedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Create compound unique index to prevent mapping the same account number multiple times for a user
linkedAccountSchema.index({ userId: 1, accountNo: 1 }, { unique: true });

module.exports = mongoose.model("LinkedAccount", linkedAccountSchema);
