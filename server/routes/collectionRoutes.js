const express = require("express");
const router = express.Router();
const Customer = require("../models/Customer");
const Collection = require("../models/Collection");
const auth = require("../middleware/auth");
const { addMonths, getPlanDurationMonths, calculateMaturityDate, getCustomerProgress, getMaturityAlertInfo } = require("../utils/maturity");
const { getGlobalSettings, calculateCustomerFine } = require("../utils/settingsHelper");

// Helper to get current YYYY-MM cycle
function getCurrentCycle() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

// Helper to generate the list of months covered by this payment
function getMonthsPaidList(startDueDate, monthsCount) {
  const list = [];
  let current = startDueDate ? new Date(startDueDate) : new Date();

  for (let i = 0; i < monthsCount; i++) {
    const monthName = current.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    list.push(monthName);

    const year = current.getUTCFullYear();
    const month = current.getUTCMonth();
    const day = current.getUTCDate();
    current = new Date(Date.UTC(year, month + 1, Math.min(day, 28)));
  }
  return list;
}

// Apply admin authentication to all routes
router.use(auth, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access Denied: Admin role required" });
  }
  next();
});

// 📁 GET ALL CUSTOMERS WITH COLLECTION STATUS FOR A CYCLE
router.get("/", async (req, res) => {
  try {
    const cycle = req.query.cycle || getCurrentCycle();
    const settings = await getGlobalSettings();

    const customers = await Customer.find().sort({ phone: 1 }).lean();
    const collections = await Collection.find({ collectionCycle: cycle }).lean();
    const collectionMap = new Map(collections.map((c) => [c.accountNo, c]));

    const result = customers.map((cust) => {
      const coll = collectionMap.get(cust.phone) || null;
      const fineInfo = calculateCustomerFine(cust, settings);
      const durationMonths = getPlanDurationMonths(cust.paidMonths, cust.durationMonths);
      const maturityDate =
        cust.maturityDate ||
        calculateMaturityDate(cust.dueDate, cust.paidMonths, durationMonths, cust.startDate);
      const maturityAlert = getMaturityAlertInfo(maturityDate, cust.status);

      return {
        _id: cust._id,
        name: cust.name,
        accountNo: cust.phone,
        mobileNumber: cust.mobileNumber || "",
        scheme: fineInfo.schemeCode,
        schemeName: fineInfo.schemeName,
        monthlyAmount: cust.monthlyAmount,
        paidMonths: cust.paidMonths,
        durationMonths,
        totalAmount: cust.totalAmount || 0,
        startDate: cust.startDate || null,
        dueDate: cust.dueDate,
        maturityDate,
        status: cust.status,
        ...maturityAlert,
        isOverdue: fineInfo.isOverdue,
        overdueMonths: fineInfo.overdueMonths,
        finePerMonth: fineInfo.finePerMonth,
        fineRuleLabel: fineInfo.fineRuleLabel,
        fine: fineInfo.calculatedFine,
        isCollected: !!coll,
        collectionDetails: coll,
      };
    });

    res.json({
      success: true,
      cycle,
      data: result,
    });
  } catch (err) {
    console.error("Collection fetch error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 📥 MARK ACCOUNT AS COLLECTED
router.post("/collect", async (req, res) => {
  try {
    const {
      accountNo,
      monthsPaid,
      cycle,
      customAmount,
      paymentMode = "Cash",
      upiAccount = "",
      collectedBy = "",
      fineAmount,
      fineWaived = false,
      remarks = "",
    } = req.body;
    const targetCycle = cycle || getCurrentCycle();

    if (!accountNo || !monthsPaid) {
      return res.status(400).json({ success: false, error: "accountNo and monthsPaid are required" });
    }

    const customer = await Customer.findOne({ phone: accountNo });
    if (!customer) {
      return res.status(404).json({ success: false, error: "Customer account not found" });
    }

    const settings = await getGlobalSettings();
    const fineInfo = calculateCustomerFine(customer, settings);

    const count = Math.max(1, parseInt(monthsPaid, 10) || 1);
    const hasCustomAmount =
      customAmount !== undefined && customAmount !== null && String(customAmount).trim() !== "";
    const principalAmount = hasCustomAmount
      ? Math.max(0, Math.round(Number(customAmount) || 0))
      : Number(customer.monthlyAmount || 0) * count;
    const expectedFine = fineInfo.calculatedFine;

    const isWaived = Boolean(fineWaived);
    let fineCollected = expectedFine;
    if (isWaived) {
      fineCollected = 0;
    } else if (fineAmount !== undefined && fineAmount !== null && fineAmount !== "") {
      fineCollected = Math.max(0, Math.round(Number(fineAmount) || 0));
    }

    const waivedFine = Math.max(0, expectedFine - fineCollected);
    const amountReceived = principalAmount + fineCollected;

    const validModes = ["Cash", "UPI", "Agent Paid"];
    const resolvedMode = validModes.includes(paymentMode) ? paymentMode : "Cash";
    const resolvedUpiAccount = resolvedMode === "UPI" ? String(upiAccount || "").trim() : "";

    if (resolvedMode === "UPI" && !resolvedUpiAccount) {
      return res.status(400).json({
        success: false,
        error: "Please specify which UPI account received the payment.",
      });
    }

    const resolvedCollector = String(collectedBy || "").trim() || settings.agentName || "Agent";
    const customerSettled = resolvedMode !== "Agent Paid";

    const existingColl = await Collection.findOne({ accountNo, collectionCycle: targetCycle });
    const hasPrevSnapshot =
      existingColl &&
      existingColl.prevPaidMonths !== null &&
      existingColl.prevPaidMonths !== undefined;

    const basePaidMonths = hasPrevSnapshot ? Number(existingColl.prevPaidMonths) : Number(customer.paidMonths || 0);
    const baseTotalAmount = hasPrevSnapshot ? Number(existingColl.prevTotalAmount) : Number(customer.totalAmount || 0);
    const baseDueDate = hasPrevSnapshot ? existingColl.prevDueDate : customer.dueDate;
    const baseStatus = hasPrevSnapshot ? existingColl.prevStatus : customer.status;

    const monthsList = getMonthsPaidList(baseDueDate, count);

    const collection = await Collection.findOneAndUpdate(
      { accountNo, collectionCycle: targetCycle },
      {
        customerName: customer.name,
        scheme: fineInfo.schemeCode,
        monthlyAmount: customer.monthlyAmount,
        monthsPaid: count,
        principalAmount,
        expectedFine,
        fineCollected,
        waivedFine,
        fineWaived: isWaived || (expectedFine > 0 && fineCollected === 0),
        amountReceived,
        paymentMode: resolvedMode,
        upiAccount: resolvedUpiAccount,
        collectedBy: resolvedCollector,
        customerSettled,
        settledAt: customerSettled ? new Date() : null,
        settledMode: "",
        settledUpiAccount: "",
        remarks: String(remarks || "").trim(),
        monthsList,
        collectionCycle: targetCycle,
        collectedAt: new Date(),
        prevPaidMonths: basePaidMonths,
        prevTotalAmount: baseTotalAmount,
        prevDueDate: baseDueDate || null,
        prevStatus: baseStatus || "Running",
      },
      { upsert: true, new: true }
    );

    // Sync customer ledger so user portal & dashboard reflect the payment immediately
    const nextPaidMonths = basePaidMonths + count;
    const nextTotalAmount = baseTotalAmount + principalAmount;
    const nextDueDate = addMonths(baseDueDate ? new Date(baseDueDate) : new Date(), count);
    const progress = getCustomerProgress(
      nextPaidMonths,
      nextDueDate,
      customer.durationMonths,
      customer.startDate,
      customer.maturityDate
    );

    customer.paidMonths = nextPaidMonths;
    customer.totalAmount = nextTotalAmount;
    customer.dueDate = nextDueDate;
    customer.maturityDate = progress.maturityDate;
    customer.status = progress.status;
    await customer.save();

    res.json({
      success: true,
      data: collection,
    });
  } catch (err) {
    console.error("Collect error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🤝 MARK AGENT-PAID COLLECTION AS SETTLED BY CUSTOMER
router.post("/settle", async (req, res) => {
  try {
    const { accountNo, cycle, settledMode = "Cash", settledUpiAccount = "" } = req.body;
    const targetCycle = cycle || getCurrentCycle();

    if (!accountNo) {
      return res.status(400).json({ success: false, error: "accountNo is required" });
    }

    const validSettledModes = ["Cash", "UPI"];
    const mode = validSettledModes.includes(settledMode) ? settledMode : "Cash";
    const upi = mode === "UPI" ? String(settledUpiAccount || "").trim() : "";

    if (mode === "UPI" && !upi) {
      return res.status(400).json({ success: false, error: "Please select the UPI account for settlement." });
    }

    const updated = await Collection.findOneAndUpdate(
      { accountNo, collectionCycle: targetCycle },
      {
        customerSettled: true,
        settledAt: new Date(),
        settledMode: mode,
        settledUpiAccount: upi,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: "Collection record not found" });
    }

    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    console.error("Settle collection error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🧹 RESET COLLECTION STATUS (MARK BACK TO PENDING)
router.post("/reset", async (req, res) => {
  try {
    const { accountNo, cycle } = req.body;
    const targetCycle = cycle || getCurrentCycle();

    if (!accountNo) {
      return res.status(400).json({ success: false, error: "accountNo is required" });
    }

    const existingColl = await Collection.findOne({ accountNo, collectionCycle: targetCycle });
    if (
      existingColl &&
      existingColl.prevPaidMonths !== null &&
      existingColl.prevPaidMonths !== undefined
    ) {
      const customer = await Customer.findOne({ phone: accountNo });
      if (customer) {
        customer.paidMonths = existingColl.prevPaidMonths;
        customer.totalAmount = existingColl.prevTotalAmount ?? customer.totalAmount;
        customer.dueDate = existingColl.prevDueDate || null;
        customer.status = existingColl.prevStatus || "Running";
        await customer.save();
      }
    }

    await Collection.deleteOne({ accountNo, collectionCycle: targetCycle });

    res.json({
      success: true,
      message: "Collection status reset to pending successfully",
    });
  } catch (err) {
    console.error("Reset collection error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
