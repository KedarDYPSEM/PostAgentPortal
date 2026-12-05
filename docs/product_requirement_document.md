# Product Requirement Document (उत्पाद आवश्यकता दस्तावेज़ - PRD)

This document defines the functional scope, product vision, business rules, KPIs, and user personas for the Manoj Mishra savings collection portal. It includes both English and Hindi versions.

यह दस्तावेज़ मनोज मिश्रा बचत संग्रह पोर्टल के कार्यात्मक दायरे, उत्पाद दृष्टिकोण, व्यावसायिक नियमों, मुख्य प्रदर्शन संकेतकों (KPI) और उपयोगकर्ता प्रोफाइल को परिभाषित करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Executive Summary
The HPO Customer Ledger Tool is a digital web platform designed to streamline financial collections, payments, and reporting for India Post agents and depositors in Pratapgarh. It allows certified agents to replace physical logs with a digital system that calculates deposits, tracks late fees, and provides customers a transparent online passbook.

## 2. Product Vision
To establish a modern, secure, and error-free ecosystem for postal savings schemes where depositors have absolute transparency regarding their funds, and agents have automated tools to record collections and export government-compliant compliance checklists.

## 3. Product Goals
* Eliminate 100% of manual calculation discrepancies.
* Provide instant access to customer portfolios on mobile devices.
* Standardize late payment fee calculations (1% rule).
* Enable 1-click generation of PDF/Excel collection reports.

## 4. Problem Statement
Manual bookkeeping for 500+ postal accounts results in:
* Discrepancies between physical passbooks and agents' cash collection registers.
* Customer anxiety due to lack of a real-time digital balance viewer.
* Human error in counting overdue months and calculating late payment fines.
* Heavy administrative overhead for compiling weekly deposits.

## 5. User Personas

### A. Customer (User)
* **Demographics:** Local residents, small shopkeepers, retired professionals in Pratapgarh.
* **Goal:** Verify that their cash deposits are safely credited, see when their next payment is due, and track maturity milestones.
* **Pain Points:** Lack of immediate receipts, confusion over remaining months, fear of missing deadlines.

### B. Agent (Admin/Owner)
* **Name:** Manoj Kumar Mishra (Authorized HPO Agent).
* **Goal:** Streamline cash collections, see exactly who has paid for the current month, and print official reports for the Post Office.
* **Pain Points:** Spending hours auditing accounts, manually calculating 1% late fines, and typing out deposit logs.

---

## 6. Functional Requirements

### FR-1: Account Security & Access
* Customers must be able to log in with their phone number and a profile password, OR perform a quick direct login using their Account Number and its last 4 digits as a PIN.
* Agent must have a secure Admin Panel login.

### FR-2: Customer Dashboard
* Display active savings accounts with scheme types (RD, MIS, FD).
* Progress bar showing amount saved vs target.
* Color-coded status cards (Green: Matured, Blue: On Track, Yellow: Due soon, Red: Overdue).
* Details modal with next due date, maturity date, and monthly deposit.
* Feedback form allowing customers to rate the service and send notes directly to the agent.

### FR-3: Agent collections checklist
* Main overview table showing active accounts, current monthly cycle, and collection status.
* Real-time text search by customer name or account number.
* Interactive filters: "All", "Paid", "Pending".
* "Record Cash Collection" action: Agent can select the number of months paid (1-12). The system automatically calculates total cash received, updates next due dates, and marks the account as paid for the cycle.
* "Reset" collection button to revert mistaken records.
* Export report buttons: Generate Microsoft Excel (`.xlsx`) spreadsheets and PDF booklets.

### FR-4: Database Import (Ledger Synchronize)
* Drag-and-drop PDF upload component in the Admin panel.
* When a PDF from the official India Post system is uploaded, the backend clears existing ledger records, scans the document tokens, parses active accounts, names, monthly denominations, and imports them.
* **Constraint:** All registered customer login profiles and account mapping credentials must remain completely untouched during imports.

---

## 7. Non-Functional Requirements
* **Response Time:** Page compilation under Turbopack dev server within 1-2s; API response time under 150ms.
* **Security:** Sensitive data protected using Bcrypt and SSL/TLS.
* **Mobile Responsiveness:** Checklist table shifts into a responsive card layout on screens smaller than 768px.
* **Usability:** Simple terminology ("Total accounts list" instead of "Ledger portfolios") for non-technical users.

## 8. Business Rules
* **Maturity Shift:** If an RD account has up to 60 paid months, its plan duration is 60 months. If it reaches 61 months or more, its target duration is automatically extended to 120 months.
* **Late Fee:** A late payment fine of 1% per month is applied to the monthly deposit value for every month overdue.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. कार्यकारी सारांश
यह पोर्टल प्रतापगढ़ में अधिकृत भारतीय डाक एजेंटों और उनके जमाकर्ताओं के लिए एक डिजिटल वेब प्लेटफ़ॉर्म है। यह एजेंट को कागज़ी रजिस्टर के स्थान पर एक सुरक्षित डिजिटल बहीखाता उपलब्ध कराता है जो जमा को ट्रैक करता है, विलंब शुल्क की गणना करता है और ग्राहकों को एक स्पष्ट डिजिटल पासबुक प्रदान करता है।

## 2. उत्पाद का दृष्टिकोण
डाकघर बचत योजनाओं के लिए एक आधुनिक, सुरक्षित और त्रुटि-मुक्त पारिस्थितिकी तंत्र स्थापित करना जहाँ जमाकर्ताओं के पास अपने पैसे की पूर्ण पारदर्शिता हो और एजेंटों के पास लेनदेन रिकॉर्ड करने के लिए स्वचालित उपकरण हों।

## 3. उत्पाद लक्ष्य
* मैन्युअल गणना की विसंगतियों को 100% समाप्त करना।
* मोबाइल उपकरणों पर ग्राहक के खाते की तुरंत दृश्यता प्रदान करना।
* विलंब शुल्क (1% नियम) की स्वचालित गणना करना।
* एक क्लिक में एक्सेल और पीडीएफ कलेक्शन रिपोर्ट तैयार करना।

## 4. समस्या विवरण
500+ डाक खातों के मैन्युअल रिकॉर्ड-कीपिंग के कारण निम्नलिखित समस्याएं होती हैं:
* पासबुक प्रविष्टियों और एजेंट के नकदी रजिस्टर के बीच विसंगतियां।
* रीयल-टाइम ऑनलाइन विवरण न होने के कारण जमाकर्ताओं में असुरक्षा की भावना।
* देय महीनों की गिनती और जुर्माने की गणना में मानवीय त्रुटि।

## 5. उपयोगकर्ता प्रोफाइल (Personas)

### क. ग्राहक (जमाकर्ता)
* **लक्ष्य:** यह जांचना कि उनका पैसा सुरक्षित रूप से जमा हो गया है, अगली किस्त की तारीख देखना और मैच्योरिटी की स्थिति जानना।
* **चुनौतियां:** रसीदों का तुरंत न मिलना, बचे हुए महीनों की गणना में भ्रम।

### ख. अधिकृत एजेंट (मनोज कुमार मिश्रा)
* **लक्ष्य:** नकद संग्रह को आसान बनाना, यह देखना कि चालू माह में किसने भुगतान किया है और डाकघर के लिए रिपोर्ट तैयार करना।
* **चुनौतियां:** कागज़ी खातों को मिलाने में घंटों बिताना और विलंब शुल्क की गणना करना।

---

## 6. कार्यात्मक आवश्यकताएं (Functional Requirements)

### FR-1: खाता सुरक्षा और लॉगिन
* ग्राहक मोबाइल नंबर और पासवर्ड से लॉगिन कर सकते हैं, अथवा सीधे अपने 12-अंकों के खाता संख्या और उसके अंतिम 4 अंकों के पिन से त्वरित लॉगिन कर सकते हैं।
* एजेंट के पास सुरक्षित एडमिन पैनल लॉगिन होगा।

### FR-2: ग्राहक डैशबोर्ड
* सभी सक्रिय बचत खातों (RD, MIS, FD) की सूची।
* परिपक्वता प्रगति चक्र (Maturity Progress Circle) जो यह दिखाता है कि कितने प्रतिशत बचत लक्ष्य हासिल कर लिया गया है।
* शिकायत और फीडबैक फॉर्म ताकि ग्राहक अपनी राय एजेंट को भेज सकें।

### FR-3: एजेंट कलेक्शन चेकलिस्ट
* मुख्य सूची जिसमें खाता संख्या, नाम, मासिक जमा राशि और कलेक्शन की स्थिति दिखाई देती है।
* नाम या खाता संख्या द्वारा रीयल-टाइम खोज।
* **संग्रह रिकॉर्ड:** एजेंट 1 से 12 महीने की किस्त एक बार में जमा कर सकता है। प्रणाली स्वतः कुल राशि जोड़कर अगली देय तिथि अपडेट करती है।
* **रीसेट:** गलत प्रविष्टि को वापस लेने की सुविधा।
* **रिपोर्ट निर्यात:** पीडीएफ और एक्सेल फॉर्मेट में रिपोर्ट डाउनलोड करना।

### FR-4: डेटाबेस आयात (सिंक)
* आधिकारिक इंडिया पोस्ट पीडीएफ फाइल अपलोड करने की सुविधा। पीडीएफ अपलोड करने पर पुराना लेजर डेटा अपडेट हो जाएगा, लेकिन ग्राहकों के प्रोफाइल पासवर्ड डिलीट नहीं होंगे।

---

## 7. व्यावसायिक नियम (Business Rules)
* **परिपक्वता विस्तार (Maturity Shift):** आरडी (RD) खाते 60 महीने पर पूरे हो जाते हैं। यदि जमा किस्त 61 महीने या उससे अधिक हो जाती है, तो खाता स्वतः 120 महीने की परिपक्वता अवधि में स्थानांतरित हो जाएगा।
* **विलंब शुल्क (Late Fee):** देय तिथि समाप्त होने के बाद प्रत्येक माह की देरी पर मासिक किस्त राशि का 1% विलंब शुल्क लागू होगा।
