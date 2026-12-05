# Backend Documentation (बैकएंड दस्तावेज़)

This document describes the backend architecture, API routing design, controllers, middleware stack, and operational services powering the savings collection server. It includes both English and Hindi versions.

यह दस्तावेज़ बचत संग्रह सर्वर को संचालित करने वाले बैकएंड आर्किटेक्चर, एपीआई राउटिंग डिज़ाइन, कंट्रोलर्स, मिडलवेयर स्टैक और परिचालन सेवाओं का वर्णन करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Directory Architecture

```
server/
├── index.js                  # Express application entry point
├── middleware/
│   └── auth.js               # JWT security interceptor
├── models/
│   ├── User.js               # Registered login profiles
│   ├── Customer.js           # Post office account ledger
│   ├── Collection.js         # Collection log cycle entries
│   └── Feedback.js           # Rating reviews
├── routes/
│   ├── authRoutes.js         # User registration, login, linking
│   ├── adminAuth.js          # Admin login and overrides
│   ├── collectionRoutes.js   # Cash collection transactions
│   └── importRoutes.js       # JSON/Excel/PDF upload handlers
└── utils/
    ├── pdfParser.js          # India Post PDF parser logic
    ├── maturity.js           # Date modifiers and extensions
    └── customerImport.js     # BulkWrite schema normalizations
```

---

## 2. Authentication Middleware (`middleware/auth.js`)
* Decodes the Bearer token sent in request headers (`Authorization: Bearer <Token>`).
* Employs the `jsonwebtoken` library and checks signature using `process.env.JWT_SECRET`.
* Injects user ID and role details onto `req.user` for controller access check.

---

## 3. Route Handlers & Controllers

### A. Customer Auth Router (`routes/authRoutes.js`)
* **`POST /register`:** Registration page controller.
  * Validates password ($\ge 6$ chars) and account lists.
  * Checks name similarities against imported records using the fuzzy algorithm (`areNamesSimilar()`).
  * Hashes passwords using `bcryptjs` and signs JWT session keys.
* **`POST /login`:** Performs credentials match.
  * Looks up user by contact mobile.
  * Falls back to checking matching Customer account numbers using the last 4 digits of the account as a PIN code.
* **`POST /link`:** Links an HPO account to a registered profile.
  * Checks name matches between registration owner name and ledger holder name.

### B. Admin Collections Router (`routes/collectionRoutes.js`)
* **`GET /`:** Checklist generator API.
  * Fetches all customers and maps them against current month collection records.
  * Calculates elapsed days to determine overdue months count.
  * Multiplies monthly deposit by overdue months and applies **1% interest fine** if past due date.
* **`POST /collect`:** Confirms neighborhood collections.
  * Generates covered months labels (e.g. `["Jun 2026", "Jul 2026"]`).
  * Creates or updates the `Collection` record.
* **`POST /reset`:** Deletes collection record, reverting status to pending.

### C. Import Router (`routes/importRoutes.js`)
* **`POST /pdf`:** Parses India Post Deposit Accounts List PDF.
  * Invokes the parser utility which scans string tokens.
  * Performs a transaction: wipes the existing `Customer` database and rebuilds accounts using Mongoose bulkWrite.
  * *Security constraint:* Customer login profiles and linked account maps remain untouched.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. डायरेक्टरी आर्किटेक्चर (Directory Layout)
* **`index.js`:** बैकएंड वेब सर्वर का मुख्य प्रवेश बिंदु।
* **`middleware/auth.js`:** प्रमाणीकरण मिडलवेयर जो हर अनुरोध पर सुरक्षा टोकन (JWT) की जांच करता है।
* **`models/`:** डेटाबेस स्कीमा फाइल्स (ग्राहक, उपयोगकर्ता, संग्रह, फीडबैक)।
* **`routes/`:** विभिन्न एपीआई एंडपॉइंट्स (कंट्रोलर) के लिए रूटिंग मॉड्यूल।
* **`utils/`:** सहायक स्क्रिप्ट जैसे पीडीएफ पार्सर और परिपक्वता गणना उपकरण।

---

## 2. प्रमाणीकरण मिडलवेयर (`middleware/auth.js`)
* यह सुरक्षा मिडलवेयर अनुरोध हेडर (`Authorization`) से टोकन प्राप्त करता है।
* टोकन को `process.env.JWT_SECRET` का उपयोग करके सत्यापित किया जाता है।
* टोकन मान्य होने पर, ग्राहक विवरण (ID और भूमिका) को `req.user` में सहेज दिया जाता है।

---

## 3. कंट्रोलर और रूट विवरण (API Endpoints)

### क. ग्राहक सुरक्षा एपीआई (`routes/authRoutes.js`)
* **पंजीकरण (`POST /register`):** ग्राहक की प्रोफाइल बनाता है। नाम का मिलान डाक पासबुक के नाम से करने के लिए फ़ज़ी नेम समानता फ़ंक्शन (`areNamesSimilar()`) का उपयोग किया जाता है।
* **लॉगिन (`POST /login`):** ग्राहक मोबाइल नंबर या खाता संख्या दर्ज करके लॉग इन कर सकते हैं। यदि प्रोफाइल पंजीकृत नहीं है, तो वे खाता संख्या और उसके अंतिम 4 अंकों के पिन से त्वरित लॉगिन कर सकते हैं।
* **खाता लिंक करना (`POST /link`):** प्रोफाइल के साथ अन्य डाक खाता जोड़ने की अनुमति देता है।

### ख. कलेक्शन एपीआई (`routes/collectionRoutes.js`)
* **चेकलिस्ट विवरण (`GET /`):** यह सूची सभी ग्राहकों के बचत विवरण और चालू महीने की संग्रह स्थिति प्रदान करती है।
* **विलंब शुल्क गणना:** देय तिथि बीत जाने पर किस्त राशि पर **1% प्रति माह का जुर्माना** स्वतः जोड़ा जाता है।
* **नकद संग्रह दर्ज करना (`POST /collect`):** किस्त जमा होने पर स्थिति को "जमा" (Paid) मार्क करता है।
* **कलेक्शन रीसेट (`POST /reset`):** प्रविष्टि की गलती होने पर संग्रह प्रविष्टि को मिटाकर लंबित करता है।

### ग. डाकघर सिंक एपीआई (`routes/importRoutes.js`)
* **पीडीएफ आयात (`POST /pdf`):** आधिकारिक डाकघर की पीडीएफ फाइल अपलोड करने की अनुमति देता है। सर्वर पीडीएफ के भीतर से 12-अंकों के खाते, धारक का नाम, जमा राशि और अगली देय तिथि को पार्स करता है और डेटाबेस सिंक करता है।
