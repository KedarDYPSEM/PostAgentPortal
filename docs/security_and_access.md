# Security & Access Document (सुरक्षा और एक्सेस नियंत्रण दस्तावेज़)

This document defines the authentication architecture, Role-Based Access Control (RBAC) definitions, input sanitization protocols, security matrices, and vulnerability analysis for the Manoj Mishra savings collection portal. It includes both English and Hindi versions.

यह दस्तावेज़ मनोज मिश्रा बचत संग्रह पोर्टल के लिए प्रमाणीकरण (authentication) आर्किटेक्चर, भूमिका-आधारित पहुंच नियंत्रण (RBAC) परिभाषाओं, इनपुट सैनिटाइजेशन प्रोटोकॉल, सुरक्षा मैट्रिक्स और भेद्यता (vulnerability) विश्लेषण को परिभाषित करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Authentication Details
The portal uses stateless **JSON Web Tokens (JWT)** for user and administrator sessions:
* **Storage:** Client applications store token variables inside browser `localStorage`.
* **Verification:** The backend intercepts requests using `auth.js` middleware, reading headers formatted as `Authorization: Bearer <TOKEN>`.
* **Expirations:** Admin tokens and Customer tokens are set with custom expiry dates (default 2 days) to enforce secure timeouts.
* **Legacy Check:** Allows login with an Account Number and the last 4 digits of the account number as a PIN code, issuing a token with the role `legacy_customer`.
* **Automatic Logout on Reload:** Session tokens (`token`, `user`, `adminToken`) are automatically wiped from storage when a page reload/refresh is detected, immediately logging the user out.
* **Idle Inactivity Timeout:** Customer sessions automatically expire after 5 minutes of total user inactivity (no mouse, click, or keyboard actions). Administrative Agent (Admin) sessions are exempt from this timeout.

## 2. Authorization (RBAC Roles)
The platform defines three roles in its user directory:
1. **User (Customer):** Can only view their own linked accounts, look up payment status, and submit rating feedbacks.
2. **Legacy Customer:** Can only view the specific ledger account matching their login username.
3. **Agent (Admin):** Manoj Kumar Mishra. Full access to the collections checklist, cash collection triggers, report exports, and PDF synchronization imports.

---

## 3. Security Matrix Table

| Module / Endpoint | Guest | Legacy Customer | User (Customer) | Agent (Admin) |
| :--- | :---: | :---: | :---: | :---: |
| **Landing Page / Stats Summary** | View | View | View | View |
| **Customer Portfolio View** | Denied | View Own Only | View Linked Only | View All |
| **Record Cash Collection** | Denied | Denied | Denied | Execute |
| **Reset Collection Status** | Denied | Denied | Denied | Execute |
| **Feedback Submission** | Denied | Denied | Submit | View All |
| **Import India Post PDF** | Denied | Denied | Denied | Execute |
| **Link Another Account** | Denied | Denied | Link Own | Link Any |

---

## 4. API & Application Security Controls
* **Input Validation:** Backend endpoints use parsing checks to sanitize names, telephone formats, and monetary values before running database writes.
* **XSS Protection:** Next.js automatically escapes outputs rendered inside React nodes, preventing cross-site scripting attacks.
* **NoSQL Injection:** MongoDB queries are formulated using Mongoose schemas, preventing raw command injections.
* **Password Hashing:** Customer passwords are encrypted using `bcryptjs` with 10 salt rounds.

## 5. Security Risks & Recommended Fixes
1. **Local Storage JWT Storage (Medium Risk):**
   * *Risk:* LocalStorage is accessible by any script running on the same domain, leaving it vulnerable to XSS-based token theft.
   * *Fix:* Shift token storage to HTTP-Only secure cookies.
2. **Missing Rate Limiting (Medium Risk):**
   * *Risk:* Attackers could brute-force account numbers or PIN logins.
   * *Fix:* Install `express-rate-limit` on `/api/auth/login` and `/api/admin/login`.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. प्रमाणीकरण विवरण (Authentication)
पोर्टल ग्राहक और एडमिन सत्रों के लिए **JSON वेब टोकन (JWT)** का उपयोग करता है:
* **संग्रहण (Storage):** ब्राउज़र के `localStorage` में टोकन को सुरक्षित रखा जाता है।
* **सत्यापन (Verification):** बैकएंड `auth.js` मिडलवेयर के माध्यम से हर अनुरोध पर टोकन की जांच करता है।
* **लिगेसी लॉगिन (Legacy Login):** पुराने ग्राहकों के लिए पासवर्ड के रूप में उनके खाता नंबर के अंतिम 4 अंकों का पिन उपयोग करने की सुविधा दी गई है, जिसे `legacy_customer` रोल दिया जाता है।
* **रीलोड पर ऑटोमैटिक लॉगआउट:** पेज को रिफ्रेश या रीलोड करने पर सभी टोकन लोकल स्टोरेज से साफ हो जाते हैं और सत्र बंद हो जाता है।
* **निष्क्रियता टाइमआउट (Timeout):** 5 मिनट तक कोई हलचल न होने पर ग्राहक का सत्र स्वतः समाप्त हो जाता है। एजेंटों को इस समय-सीमा से छूट दी गई है।

## 2. प्राधिकरण (Authorization - RBAC)
सिस्टम में तीन मुख्य सुरक्षा भूमिकाएं परिभाषित हैं:
1. **कस्टमर (User):** केवल अपने स्वयं के लिंक किए गए खाते देख सकते हैं, बचत प्रगति ट्रैक कर सकते हैं और फीडबैक सबमिट कर सकते हैं।
2. **लिगेसी कस्टमर (Legacy Customer):** लॉगिन अकाउंट से मेल खाने वाले एकल खाते के लेजर को देखने तक सीमित।
3. **एजेंट (Admin):** मनोज कुमार मिश्रा। कलेक्शन लिस्ट, पेमेंट एंट्री, एक्सेल/पीडीएफ डाउनलोड और पीडीएफ डेटा सिंक करने की पूर्ण अनुमति।

---

## 3. सुरक्षा मैट्रिक्स तालिका (Security Matrix Table)

| मॉड्यूल / एंडपॉइंट | अतिथि (Guest) | लिगेसी ग्राहक | पंजीकृत ग्राहक | एजेंट (Admin) |
| :--- | :---: | :---: | :---: | :---: |
| **मुख्य वेबसाइट / सांख्यिकी** | देखें | देखें | देखें | देखें |
| **कस्टमर डैशबोर्ड** | अस्वीकृत | केवल अपना देखें | केवल लिंक देखें | सभी देखें |
| **किस्त संग्रह (Collection Entry)** | अस्वीकृत | अस्वीकृत | अस्वीकृत | निष्पादित करें |
| **कलेक्शन रीसेट (Reset Entry)** | अस्वीकृत | अस्वीकृत | अस्वीकृत | निष्पादित करें |
| **प्रतिक्रिया (Feedback)** | अस्वीकृत | अस्वीकृत | भेजें | सभी देखें |
| **डाकघर PDF अपलोड** | अस्वीकृत | अस्वीकृत | अस्वीकृत | निष्पादित करें |
| **नया खाता जोड़ना** | अस्वीकृत | अस्वीकृत | अपना जोड़ें | कोई भी जोड़ें |

---

## 4. तकनीकी सुरक्षा नियंत्रण (Security Controls)
* **इनपुट सत्यापन:** बैकएंड इनपुट फ़ील्ड (जैसे फोन, नाम, राशि) को डेटाबेस में प्रविष्टि से पहले सैनिटाइज़ करता है।
* **पासवर्ड एन्क्रिप्शन:** ग्राहकों के पासवर्ड को `bcryptjs` का उपयोग करके सुरक्षित रूप से हैश (encrypt) किया जाता है।
* **XSS और इंजेक्शन सुरक्षा:** Next.js स्वचालित रूप से रिएक्ट नोड्स में रेंडर किए गए आउटपुट को एस्केप करता है, जिससे एक्सएसएस (XSS) हमलों का खतरा टल जाता है।
