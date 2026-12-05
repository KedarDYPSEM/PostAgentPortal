# Roles & Access Controls Matrix (भूमिकाएं और पहुंच नियंत्रण मैट्रिक्स)

This document defines the Role-Based Access Control (RBAC) rules, module accessibility, and action permissions active across the savings collection portal. It includes both English and Hindi versions.

यह दस्तावेज़ बचत संग्रह पोर्टल पर सक्रिय भूमिका-आधारित पहुंच नियंत्रण (RBAC) नियमों, मॉड्यूल पहुंच और कार्रवाई अनुमतियों को परिभाषित करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Access Levels Description
1. **Guest (Unauthenticated User):** Any visitor to the public portal website. Can view scheme descriptions, compute returns, and read public reviews.
2. **Legacy Customer (Fallback Account Login):** Authenticated using an India Post 12-digit Account Number and the last 4 digits of the account as a PIN. Access is strictly limited to viewing the specific ledger account matching the login ID. Cannot link multiple accounts or submit feedback.
3. **Customer (Registered Mobile Profile):** Authenticated using a registered mobile number and password. Can manage multiple linked portfolios, switch between accounts on their dashboard, download PDF statements, and write feedback.
4. **Admin (Agent Manoj Mishra):** Authenticated via admin credentials. Has full administrative access to record collections, edit customer portfolios, modify customer passwords, moderate reviews, and upload India Post ledger PDF sheets.

---

## 2. Role-to-Module Access Matrix

| System Module | Guest | Legacy Customer | Customer | Admin |
| :--- | :---: | :---: | :---: | :---: |
| **Landing Page & Calculators** | View | View | View | View |
| **Registration & Profile Setup** | Create | Denied | Denied | Denied |
| **My Portfolio Dashboard** | Denied | View (Own Account) | View (Linked Accounts) | View (All Accounts) |
| **Download PDF Statement** | Denied | Export (Own) | Export (Linked) | Export (All) |
| **Write Feedback / Review** | Denied | Denied | Create | Denied |
| **Collection Checklist Portal** | Denied | Denied | Denied | View, Update, Reset |
| **Clear / Reset Database** | Denied | Denied | Denied | Delete |
| **User Mappings Manager** | Denied | Denied | Denied | View, Create, Delete |

---

## 3. Action Permissions Breakdown
* **View (Read):** Guests read public summary stats; Legacy users read matching ledger row; Customers read linked accounts; Admin reads all systems.
* **Create/Update (Write):** Customers link new profiles and submit reviews; Admin records collections, alters profiles, and resets collections.
* **Delete (Destructive):** Restricted to Admin (can clear database ledgers, unlink maps, and delete reviews).

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. सुरक्षा भूमिकाओं का विवरण (Access Roles)
1. **अतिथि (Guest):** सार्वजनिक वेबसाइट का कोई भी विज़िटर। यह केवल योजनाओं की जानकारी ले सकता है, ब्याज की गणना कर सकता है और सार्वजनिक समीक्षाएं पढ़ सकता है।
2. **लिगेसी ग्राहक (Legacy Customer):** खाता नंबर और पिन (अंतिम 4 अंक) से लॉगिन करने वाले ग्राहक। यह केवल अपने विशिष्ट खाते का विवरण देख सकते हैं। फीडबैक या नया खाता जोड़ने की अनुमति नहीं है।
3. **पंजीकृत ग्राहक (Customer):** मोबाइल नंबर और पासवर्ड से लॉगिन करने वाले ग्राहक। ये अपने डैशबोर्ड पर एकाधिक लिंक किए गए खाते देख सकते हैं, खाता सारांश पीडीएफ डाउनलोड कर सकते हैं और फीडबैक भेज सकते हैं।
4. **अधिकृत एजेंट (Admin):** मनोज कुमार मिश्रा। सभी ग्राहकों के संग्रह दर्ज करने, विवरण संपादित करने, पासवर्ड बदलने और डाकघर पीडीएफ अपलोड करने की पूर्ण शक्ति।

---

## 2. मॉड्यूल आधारित पहुंच मैट्रिक्स (Role Matrix)

| सिस्टम मॉड्यूल | अतिथि (Guest) | लिगेसी ग्राहक | पंजीकृत ग्राहक | एजेंट (Admin) |
| :--- | :--- | :--- | :--- | :--- |
| **योजनाएं और कैलकुलेटर** | देखें | देखें | देखें | देखें |
| **पंजीकरण फॉर्म** | भरें | अस्वीकृत | अस्वीकृत | अस्वीकृत |
| **ग्राहक डैशबोर्ड** | अस्वीकृत | केवल अपना देखें | केवल लिंक देखें | सभी देखें |
| **पीडीएफ सारांश डाउनलोड** | अस्वीकृत | अपना डाउनलोड | अपना डाउनलोड | सभी डाउनलोड |
| **फीडबैक / समीक्षा** | अस्वीकृत | अस्वीकृत | भेजें | अस्वीकृत |
| **संग्रह चेकलिस्ट** | अस्वीकृत | अस्वीकृत | अस्वीकृत | देखें और जमा करें |
| **डेटाबेस रीसेट** | अस्वीकृत | अस्वीकृत | अस्वीकृत | पूर्ण अधिकार |

---

## 3. कार्रवाई अनुमतियाँ विवरण (Action Scopes)
* **देखें (View):** सामान्य उपयोगकर्ता केवल सार्वजनिक जानकारी देखते हैं; ग्राहक अपने व्यक्तिगत खाते देख सकते हैं; एडमिन पूरे सिस्टम को देख सकता है।
* **संपादित करें (Create / Update):** ग्राहक नए खाते लिंक कर सकते हैं; एडमिन कलेक्शन दर्ज कर सकता है, पासवर्ड बदल सकता है।
* **मिटाएं (Delete):** केवल एडमिन को डेटाबेस लेजर साफ़ करने, फ़ीडबैक हटाने और यूज़र प्रोफाइल डिलीट करने का अधिकार है।
