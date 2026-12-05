const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const LinkedAccount = require("../models/LinkedAccount");
const Customer = require("../models/Customer");
const { signToken } = require("../utils/jwt");

router.post("/", async (req, res) => {
  try {
    let { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: "Missing mobile / account number or password" });
    }

    phone = String(phone).trim();
    password = String(password).trim();

    // 1. Try to find the user by contact phone (mobile)
    let user = await User.findOne({ phone });

    // 2. If not found by mobile, check if phone was entered as a linked HPO accountNo
    if (!user) {
      const link = await LinkedAccount.findOne({ accountNo: phone });
      if (link) {
        user = await User.findById(link.userId);
      }
    }

    // 3. If User profile exists, check credentials
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (isMatch) {
        const token = signToken({
          id: user._id,
          role: user.role,
        });

        return res.json({
          success: true,
          token,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
          },
        });
      }
    }

    // 4. Fallback legacy account login (Account No. + Last 4 digits PIN)
    const customer = await Customer.findOne({ phone });
    if (customer) {
      const pinCode = phone.slice(-4);
      if (password === pinCode) {
        const token = signToken({
          id: customer._id,
          role: "legacy_customer",
        });

        return res.json({
          success: true,
          token,
          user: {
            _id: customer._id,
            name: customer.name,
            phone: customer.phone,
            role: "legacy_customer",
          },
        });
      }
    }

    res.status(400).json({ message: "Invalid credentials. Please verify details." });
  } catch (err) {
    console.error("Portal login error:", err.message);
    res.status(500).json({ message: "Server authentication error" });
  }
});

module.exports = router;
