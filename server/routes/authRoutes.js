const router = require("express").Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const LinkedAccount = require("../models/LinkedAccount");
const Customer = require("../models/Customer");
const Collection = require("../models/Collection");
const { toCustomerView } = require("../utils/customerView");
const { signToken } = require("../utils/jwt");
const auth = require("../middleware/auth");
const { getGlobalSettings } = require("../utils/settingsHelper");

// ==========================================
// 🏷️ FUZZY NAME SIMILARITY MATCHING UTILITY
// ==========================================
function areNamesSimilar(nameA, nameB) {
  const clean = (str) => {
    return String(str)
      .toLowerCase()
      .replace(/(mr|mrs|shri|kumari|kumar|devi|ji|dr|miss|shree)\.?\s+/g, "") // remove titles
      .replace(/[^a-z0-9\s]/g, "") // remove special chars
      .trim();
  };
  
  const a = clean(nameA);
  const b = clean(nameB);
  
  if (!a || !b) return false;
  if (a === b) return true;
  
  // Substring match
  if (a.includes(b) || b.includes(a)) return true;
  
  // Word tokens
  const wordsA = a.split(/\s+/).filter(w => w.length > 2);
  const wordsB = b.split(/\s+/).filter(w => w.length > 2);
  
  if (wordsA.length === 0 || wordsB.length === 0) {
    return a.slice(0, 3) === b.slice(0, 3);
  }
  
  // Filter out common surnames to check first names
  const commonSurnames = ["singh", "kumar", "devi", "sharma", "mishra", "prasad", "verma", "gupta", "yadav"];
  const uniqueWordsA = wordsA.filter(w => !commonSurnames.includes(w));
  const uniqueWordsB = wordsB.filter(w => !commonSurnames.includes(w));
  
  const intersectionUnique = uniqueWordsA.filter(w => uniqueWordsB.includes(w));
  if (intersectionUnique.length > 0) return true;
  
  const intersection = wordsA.filter(w => wordsB.includes(w));
  if (intersection.length >= Math.min(wordsA.length, wordsB.length, 2)) return true;
  
  return false;
}

// 📝 REGISTER CUSTOMER PROFILE WITH MULTIPLE ACCOUNTS LINKING
router.post("/register", async (req, res) => {
  try {
    let { name, email, phone, password, accountNos } = req.body;

    if (!name || !email || !phone || !password || !accountNos) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (typeof password !== "string" || password.trim().length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    if (!Array.isArray(accountNos) || accountNos.length === 0) {
      return res.status(400).json({ message: "At least one HPO account number must be provided" });
    }

    email = String(email).trim().toLowerCase();
    phone = String(phone).trim();

    // 1. Verify each HPO Account exists in database
    const settings = await getGlobalSettings();
    const customers = [];
    for (let acc of accountNos) {
      acc = String(acc).trim();
      const customer = await Customer.findOne({ phone: acc });
      if (!customer) {
        return res.status(400).json({ message: `Provided HPO account number '${acc}' is not registered in our records. Please contact Agent ${settings.agentName}.` });
      }
      customers.push(customer);
    }

    // 2. Ensure all account numbers belong to the same person
    const firstCustomer = customers[0];
    for (let i = 1; i < customers.length; i++) {
      if (!areNamesSimilar(firstCustomer.name, customers[i].name)) {
        return res.status(400).json({ 
          message: `Validation failed: Accounts do not belong to the same customer. Account '${firstCustomer.phone}' belongs to '${firstCustomer.name}' but Account '${customers[i].phone}' belongs to '${customers[i].name}'.` 
        });
      }
    }

    // 3. Ensure the registration profile name matches/is similar to HPO records
    if (!areNamesSimilar(name, firstCustomer.name)) {
      return res.status(400).json({
        message: `Validation failed: Registration profile name '${name}' does not match the registered account holder name '${firstCustomer.name}' in our records.`
      });
    }

    // 4. Check if a User already exists with this mobile contact number or email
    const existingUser = await User.findOne({ $or: [{ phone }, { email }] });
    if (existingUser) {
      return res.status(400).json({ message: "A user with this mobile number or email is already registered." });
    }

    // 5. Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // 6. Create User Profile
    const newUser = await User.create({
      name: String(name).trim(),
      email,
      phone,
      password: passwordHash,
    });

    // 7. Create LinkedAccount maps
    for (let acc of accountNos) {
      acc = String(acc).trim();
      await LinkedAccount.create({
        userId: newUser._id,
        accountNo: acc,
      });
    }

    // 8. Sign JWT
    const token = signToken({
      id: newUser._id,
      role: newUser.role,
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ message: "Server registration error" });
  }
});

// 🔑 SECURE LOGIN (CONTACT MOBILE OR LINKED ACCOUNT WITH FALLBACK)
router.post("/login", async (req, res) => {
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
    console.error("Login error:", err);
    res.status(500).json({ message: "Server authentication error" });
  }
});

// 📂 FETCH LOGGED IN PROFILE & LINKED PORTFOLIOS
router.get("/me", auth, async (req, res) => {
  try {
    // Check if legacy user session
    if (req.user.role === "legacy_customer") {
      const customer = await Customer.findById(req.user.id);
      if (!customer) return res.status(404).json({ message: "Account not found" });

      const collections = await Collection.find({ accountNo: customer.phone })
        .sort({ collectedAt: -1 })
        .limit(24)
        .lean();

      return res.json({
        success: true,
        user: {
          _id: customer._id,
          name: customer.name,
          phone: customer.phone,
          role: "legacy_customer",
        },
        linkedAccounts: [{ ...toCustomerView(customer), collections }],
      });
    }

    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const links = await LinkedAccount.find({ userId: user._id });
    const accountsPromises = links.map(async (link) => {
      const account = await Customer.findOne({ phone: link.accountNo });
      if (!account) {
        return { phone: link.accountNo, status: "Missing", name: "Unknown", monthlyAmount: 0, paidMonths: 0, totalAmount: 0, collections: [] };
      }
      const collections = await Collection.find({ accountNo: account.phone })
        .sort({ collectedAt: -1 })
        .limit(24)
        .lean();
      return { ...toCustomerView(account), collections };
    });

    const linkedAccounts = await Promise.all(accountsPromises);

    res.json({
      success: true,
      user,
      linkedAccounts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔗 LINK PORTFOLIO ACCOUNT
router.post("/link", auth, async (req, res) => {
  try {
    let { accountNo, holderName } = req.body;
    if (!accountNo || !holderName) {
      return res.status(400).json({ message: "Account number and holder name are required" });
    }

    accountNo = String(accountNo).trim();
    holderName = String(holderName).trim();

    // 1. Fetch current User Profile
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 2. Check if HPO account exists
    const customer = await Customer.findOne({ phone: accountNo });
    if (!customer) {
      return res.status(404).json({ message: "Post Office account number not found in agent records. Please check or contact the agent." });
    }

    // 3. Validate holder name (fuzzy similarity checks)
    if (!areNamesSimilar(holderName, customer.name)) {
      return res.status(400).json({ message: "Validation failed: Provided holder name does not match database record." });
    }

    // 4. Validate HPO holder name matches profile owner name
    if (!areNamesSimilar(user.name, customer.name)) {
      return res.status(400).json({ message: "Validation failed: This account belongs to a different person than the profile owner." });
    }

    // 5. Verify it is not already linked
    const existingLink = await LinkedAccount.findOne({ userId: req.user.id, accountNo });
    if (existingLink) {
      return res.status(400).json({ message: "This account is already linked to your profile." });
    }

    // 6. Map the link
    await LinkedAccount.create({
      userId: req.user.id,
      accountNo,
    });

    // 7. Fetch updated list
    const links = await LinkedAccount.find({ userId: req.user.id });
    const accountsPromises = links.map(async (link) => {
      const account = await Customer.findOne({ phone: link.accountNo });
      return account 
        ? toCustomerView(account) 
        : { phone: link.accountNo, status: "Missing", name: "Unknown", monthlyAmount: 0, paidMonths: 0, totalAmount: 0 };
    });
    const linkedAccounts = await Promise.all(accountsPromises);

    res.json({
      success: true,
      linkedAccounts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🚫 UNLINK PORTFOLIO ACCOUNT
router.post("/unlink", auth, async (req, res) => {
  try {
    let { accountNo } = req.body;
    if (!accountNo) {
      return res.status(400).json({ message: "Account number is required" });
    }

    accountNo = String(accountNo).trim();

    // Delete mapping
    await LinkedAccount.deleteOne({ userId: req.user.id, accountNo });

    // Fetch updated list
    const links = await LinkedAccount.find({ userId: req.user.id });
    const accountsPromises = links.map(async (link) => {
      const account = await Customer.findOne({ phone: link.accountNo });
      return account 
        ? toCustomerView(account) 
        : { phone: link.accountNo, status: "Missing", name: "Unknown", monthlyAmount: 0, paidMonths: 0, totalAmount: 0 };
    });
    const linkedAccounts = await Promise.all(accountsPromises);

    res.json({
      success: true,
      linkedAccounts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;