const express = require("express");
const multer = require("multer");
const fs = require("fs");
const { importCustomersFromFile } = require("../utils/customerImport");
const { parseIndiaPostPDF } = require("../utils/pdfParser");
const Customer = require("../models/Customer");
const { getCustomerProgress } = require("../utils/maturity");
const auth = require("../middleware/auth");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Apply admin authentication to all routes
router.use(auth, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access Denied: Admin role required" });
  }
  next();
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const result = await importCustomersFromFile(req.file.path, req.file.originalname);

    try {
      fs.unlinkSync(req.file.path);
    } catch {}

    res.json({
      success: true,
      message: "Upload success",
      count: result.totalChanged,
      rows: result.rows,
      valid: result.valid,
      inserted: result.inserted,
      updated: result.updated,
    });
  } catch (err) {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {}
    }

    console.error("Upload error:", err.message);
    res.status(500).json({
      success: false,
      message: err.message || "Upload failed",
    });
  }
});

router.post("/pdf", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const parsedCustomers = await parseIndiaPostPDF(fileBuffer);

    if (!parsedCustomers || parsedCustomers.length === 0) {
      throw new Error("No valid customer records could be parsed from the PDF. Please verify that this is a valid India Post Deposit Accounts List PDF.");
    }

    // Delete all existing customer ledger records (keeps User profiles intact)
    await Customer.deleteMany({});

    const defaultScheme = String(req.body?.scheme || "RD").trim().toUpperCase() || "RD";

    // Bulk insert new customer records
    const operations = parsedCustomers.map((c) => {
      const progress = getCustomerProgress(c.paidMonths, c.dueDate);
      
      const customerData = {
        name: c.name,
        phone: c.accountNo, // Phone is used to store accountNo
        scheme: defaultScheme,
        monthlyAmount: c.monthlyAmount,
        paidMonths: c.paidMonths,
        durationMonths: progress.durationMonths,
        totalAmount: c.paidMonths * c.monthlyAmount,
        dueDate: c.dueDate,
        maturityDate: progress.maturityDate,
        status: progress.status,
      };

      return {
        updateOne: {
          filter: { phone: customerData.phone },
          update: { $set: customerData },
          upsert: true,
        },
      };
    });

    const result = await Customer.bulkWrite(operations, { ordered: false });

    try {
      fs.unlinkSync(req.file.path);
    } catch {}

    res.json({
      success: true,
      message: "PDF imported successfully",
      processed: parsedCustomers.length,
      valid: parsedCustomers.length,
      inserted: result.upsertedCount || 0,
      updated: result.modifiedCount || 0,
    });
  } catch (err) {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {}
    }

    console.error("PDF upload/import error:", err.message);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to process and import PDF data",
    });
  }
});

module.exports = router;
