const express = require("express");
const router = express.Router();
const Customer = require("../models/Customer");
const LinkedAccount = require("../models/LinkedAccount");
const { toCustomerView } = require("../utils/customerView");
const auth = require("../middleware/auth");

// 📊 GET SYSTEM SAVINGS SUMMARY (PUBLIC FOR LANDING PAGE STATISTICS)
router.get("/summary", async (req, res) => {
  try {
    const customers = await Customer.find().select("paidMonths durationMonths status").lean();
    const totalUsers = customers.length;
    const completed = customers.filter(
      (customer) => toCustomerView(customer).status === "Completed"
    ).length;
    const running = totalUsers - completed;

    res.json({
      totalUsers,
      running,
      completed,
    });
  } catch (err) {
    console.error("Customer summary error:", err.message);
    res.status(500).json({ error: "Failed to fetch customer summary" });
  }
});

// 📁 GET ALL CUSTOMERS (ADMIN ONLY)
router.get("/", auth, async (req, res) => {
  try {
    // RBAC: Verify user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Access Denied: Admin role required" });
    }

    const data = await Customer.find()
      .sort({ name: 1 })
      .lean();

    res.json(data.map(toCustomerView));
  } catch (err) {
    console.error("Customers fetch error:", err);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
});

// 🔍 GET SINGLE CUSTOMER LEDGER (SECURED: ADMIN OR LINKED OWNER CUSTOMER ONLY)
router.get("/:phone", auth, async (req, res) => {
  try {
    const accountNo = req.params.phone;

    // RBAC: If role is customer, verify they are linked to this specific account number
    if (req.user.role !== "admin") {
      const link = await LinkedAccount.findOne({ userId: req.user.id, accountNo });
      if (!link) {
        return res.status(403).json({ error: "Access Denied: You do not have permission to view this account portfolio" });
      }
    }

    const user = await Customer.findOne({ phone: accountNo });
    if (!user) {
      return res.status(404).json({ error: "Customer account ledger not found" });
    }

    res.json(toCustomerView(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
