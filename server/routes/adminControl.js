const router = require("express").Router();
const Customer = require("../models/Customer");
const Collection = require("../models/Collection");
const User = require("../models/User");
const LinkedAccount = require("../models/LinkedAccount");
const Feedback = require("../models/Feedback");
const { toCustomerView } = require("../utils/customerView");
const { getCustomerProgress } = require("../utils/maturity");
const auth = require("../middleware/auth");

// 🛡️ Admin Verification Middleware applied to all routes
router.use(auth, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access Denied: Admin role required" });
  }
  next();
});

// 🔍 Search customer ledger by account
router.get("/search/:phone", async (req, res) => {
  const user = await Customer.findOne({ phone: req.params.phone });
  res.json(user ? toCustomerView(user) : null);
});

// ➕ Create a new customer ledger account (supports both new and existing/old customers)
router.post("/create", async (req, res) => {
  try {
    const {
      name,
      phone,
      mobileNumber = "",
      scheme = "RD",
      monthlyAmount = 0,
      paidMonths = 0,
      durationMonths,
      totalAmount,
      startDate,
      dueDate,
      maturityDate,
      status,
      notes = "",
    } = req.body;
    const trimmedName = String(name || "").trim();
    const trimmedAccount = String(phone || "").trim();

    if (!trimmedName || !trimmedAccount) {
      return res.status(400).json({ error: "Holder name and account number are required" });
    }

    const existing = await Customer.findOne({ phone: trimmedAccount });
    if (existing) {
      return res.status(400).json({ error: "An account with this number already exists" });
    }

    const parsedPaidMonths = Math.max(0, Number(paidMonths) || 0);
    const parsedMonthlyAmount = Math.max(0, Number(monthlyAmount) || 0);
    const parsedDurationMonths =
      durationMonths !== undefined && durationMonths !== null && Number(durationMonths) > 0
        ? Number(durationMonths)
        : undefined;

    const parsedStartDate = startDate ? new Date(startDate) : null;
    const validStartDate = parsedStartDate && !Number.isNaN(parsedStartDate.getTime()) ? parsedStartDate : null;

    const parsedDueDate = dueDate ? new Date(dueDate) : null;
    const validDueDate = parsedDueDate && !Number.isNaN(parsedDueDate.getTime()) ? parsedDueDate : null;

    const parsedMaturityDate = maturityDate ? new Date(maturityDate) : null;
    const validMaturityDate =
      parsedMaturityDate && !Number.isNaN(parsedMaturityDate.getTime()) ? parsedMaturityDate : null;

    const progress = getCustomerProgress(
      parsedPaidMonths,
      validDueDate,
      parsedDurationMonths,
      validStartDate,
      validMaturityDate
    );

    const resolvedTotalAmount =
      totalAmount !== undefined && totalAmount !== null && totalAmount !== "" && Number(totalAmount) >= 0
        ? Number(totalAmount)
        : parsedPaidMonths * parsedMonthlyAmount;

    const resolvedStatus = status === "Completed" || status === "Running" ? status : progress.status;

    const created = await Customer.create({
      name: trimmedName,
      phone: trimmedAccount,
      mobileNumber: String(mobileNumber || "").trim(),
      scheme: String(scheme || "RD").trim().toUpperCase(),
      monthlyAmount: parsedMonthlyAmount,
      paidMonths: parsedPaidMonths,
      durationMonths: progress.durationMonths,
      totalAmount: resolvedTotalAmount,
      startDate: validStartDate,
      dueDate: validDueDate,
      maturityDate: progress.maturityDate,
      status: resolvedStatus,
      notes: String(notes || "").trim(),
    });

    res.status(201).json(toCustomerView(created));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✏️ Update customer details (HPO records)
router.put("/update/:id", async (req, res) => {
  try {
    const existing = await Customer.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Customer not found" });
    }

    const update = { ...req.body };
    if (update.scheme !== undefined) {
      update.scheme = String(update.scheme || "RD").trim().toUpperCase();
    }
    if (update.mobileNumber !== undefined) {
      update.mobileNumber = String(update.mobileNumber || "").trim();
    }
    if (update.notes !== undefined) {
      update.notes = String(update.notes || "").trim();
    }

    const paidMonths =
      update.paidMonths === undefined ? existing.paidMonths : Math.max(0, Number(update.paidMonths) || 0);
    const monthlyAmount =
      update.monthlyAmount === undefined
        ? existing.monthlyAmount
        : Math.max(0, Number(update.monthlyAmount) || 0);
    const durationMonths =
      update.durationMonths === undefined
        ? existing.durationMonths
        : Math.max(1, Number(update.durationMonths) || 60);

    const startDate = update.startDate !== undefined ? update.startDate : existing.startDate;
    const dueDate = update.dueDate !== undefined ? update.dueDate : existing.dueDate;
    const explicitMaturity = update.maturityDate;

    const progress = getCustomerProgress(
      paidMonths,
      dueDate,
      durationMonths,
      startDate,
      explicitMaturity
    );

    update.paidMonths = paidMonths;
    update.monthlyAmount = monthlyAmount;
    update.durationMonths = progress.durationMonths;
    if (update.dueDate !== undefined) update.dueDate = dueDate;
    if (update.startDate !== undefined) update.startDate = startDate;

    if (explicitMaturity !== undefined) {
      update.maturityDate = progress.maturityDate;
    } else if (
      update.paidMonths !== undefined ||
      update.durationMonths !== undefined ||
      update.startDate !== undefined ||
      update.dueDate !== undefined
    ) {
      update.maturityDate = progress.maturityDate;
    }

    if (update.totalAmount === undefined && (req.body.paidMonths !== undefined || req.body.monthlyAmount !== undefined)) {
      update.totalAmount = paidMonths * monthlyAmount;
    } else if (update.totalAmount !== undefined) {
      update.totalAmount = Math.max(0, Number(update.totalAmount) || 0);
    }

    if (update.status !== "Completed" && update.status !== "Running") {
      update.status = progress.status;
    }

    const updated = await Customer.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );

    res.json(toCustomerView(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🗑️ Delete a single HPO Customer account (plus linked account mappings & collections)
router.delete("/customer/:id", async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: "Customer account not found" });
    }

    await LinkedAccount.deleteMany({ accountNo: customer.phone });
    await Collection.deleteMany({ accountNo: customer.phone });

    res.json({ success: true, deletedAccountNo: customer.phone });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🧹 Delete all HPO Customer account records (Clear financial database only)
router.delete("/clear", async (req, res) => {
  try {
    await Customer.deleteMany({});
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 👤 REGISTERED USER PROFILES MANAGEMENT
// ==========================================

// 👥 Get all registered user profiles with their linked account numbers
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
    
    const usersWithLinks = await Promise.all(
      users.map(async (user) => {
        const links = await LinkedAccount.find({ userId: user._id });
        return {
          ...user,
          linkedAccountsCount: links.length,
          accountNumbers: links.map(l => l.accountNo)
        };
      })
    );

    res.json(usersWithLinks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👥 Get single user details and their HPO details
router.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password").lean();
    if (!user) return res.status(404).json({ error: "User profile not found" });

    const links = await LinkedAccount.find({ userId: user._id });
    const accounts = await Promise.all(
      links.map(async (l) => {
        const cust = await Customer.findOne({ phone: l.accountNo });
        return cust 
          ? toCustomerView(cust)
          : { phone: l.accountNo, status: "Missing", name: "Unknown", monthlyAmount: 0, paidMonths: 0, totalAmount: 0 };
      })
    );

    res.json({
      user,
      accounts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👥 Link an account to a user
router.post("/users/link", async (req, res) => {
  try {
    const { userId, accountNo } = req.body;
    if (!userId || !accountNo) {
      return res.status(400).json({ error: "userId and accountNo are required" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User profile not found" });

    const customer = await Customer.findOne({ phone: accountNo });
    if (!customer) return res.status(404).json({ error: "HPO customer account not found in system records" });

    const existing = await LinkedAccount.findOne({ userId, accountNo });
    if (existing) return res.status(400).json({ error: "Account is already linked to this profile" });

    await LinkedAccount.create({ userId, accountNo });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👥 Unlink an account from a user
router.post("/users/unlink", async (req, res) => {
  try {
    const { userId, accountNo } = req.body;
    if (!userId || !accountNo) {
      return res.status(400).json({ error: "userId and accountNo are required" });
    }

    await LinkedAccount.deleteOne({ userId, accountNo });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👥 Delete user profile and all their linked accounts mappings
router.delete("/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await LinkedAccount.deleteMany({ userId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 💬 FEEDBACK MODERATION ACTIONS
// ==========================================

// ⭐ Get all reviews (detailed for admin)
router.get("/feedback", async (req, res) => {
  try {
    const data = await Feedback.find()
      .populate("user", "name phone email")
      .sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ⭐ Delete a review
router.delete("/feedback/:id", async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return res.status(404).json({ error: "Feedback review not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
