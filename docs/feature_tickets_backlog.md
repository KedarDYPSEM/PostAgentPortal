# Feature Tickets Backlog (सुविधा टिकट बैकलॉग)

This backlog contains production-ready, JIRA-style tickets outlining the future enhancements, optimization issues, and security fixes scheduled for the Manoj Mishra agent portal. It includes both English and Hindi versions.

यह बैकलॉग मनोज मिश्रा एजेंट पोर्टल के लिए निर्धारित भविष्य के सुधारों, अनुकूलन मुद्दों और सुरक्षा सुधारों को रेखांकित करने वाले प्रोडक्शन-रेडी, जीरा (JIRA)-स्टाइल टिकट प्रदान करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

### Ticket ID: PM-001 — Automated WhatsApp / SMS Payment Confirmations
* **Priority:** Critical (Blocker)
* **Effort Estimate:** 8 Story Points (3 days)
* **Dependencies:** None
* **Description:** Customers who make cash payments to Agent Manoj Mishra need immediate digital confirmation. We want to dispatch automated WhatsApp / SMS notifications immediately when a collection is recorded on the checklist page.
* **Acceptance Criteria:**
  * When the admin clicks `✓ Collect Cash` in the collections checklist, a WhatsApp message is dispatched to the customer's phone.
  * If the network fails or API credentials fail, the server records the collection in the DB but logs a warning so the request itself does not fail.
  * Messages support both English and Hindi text translations.

---

### Ticket ID: PM-002 — Offline Collection Sync Mode (IndexedDB)
* **Priority:** High
* **Effort Estimate:** 13 Story Points (5 days)
* **Dependencies:** None
* **Description:** The agent frequently travels to rural parts of Pratapgarh with unstable mobile network connections. The checklist page `/admin/collections` must support recording collections offline and syncing them automatically when connectivity is restored.
* **Acceptance Criteria:**
  * If the agent is offline, collections can be recorded and visual markers show "Pending Sync" items.
  * Once the browser detects a network connection, the system triggers batch requests to `POST /api/collections/collect` and resolves conflicts.

---

### Ticket ID: PM-003 — Mobile OTP Profile Password Reset
* **Priority:** High
* **Effort Estimate:** 5 Story Points (2 days)
* **Dependencies:** PM-001 (SMS Infrastructure)
* **Description:** Customers frequently forget their passwords. We need a secure self-service password reset system using OTP verification sent to their mobile contact phone.
* **Acceptance Criteria:**
  * Add a "Forgot Password" link on the login page.
  * User enters their mobile number, triggering a 6-digit random code sent via SMS.
  * User enters the code on the screen to open the "Set New Password" form.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

### टिकट आईडी: PM-001 — स्वचालित व्हाट्सएप / एसएमएस भुगतान पुष्टि
* **प्राथमिकता:** अति आवश्यक (Critical)
* **प्रयास का अनुमान (Effort Estimate):** 8 स्टोरी पॉइंट्स (3 दिन)
* **विवरण:** मनोज मिश्रा द्वारा नकद किस्त संग्रह दर्ज करते ही ग्राहकों के पास रीयल-टाइम व्हाट्सएप / एसएमएस पुष्टिकरण संदेश जाना चाहिए।
* **स्वीकृति मानदंड (Acceptance Criteria):**
  * एडमिन द्वारा संग्रह दर्ज करते ही व्हाट्सएप संदेश चला जाए।
  * एसएमएस/व्हाट्सएप में अंग्रेजी और हिंदी दोनों भाषाओं का समर्थन हो।

---

### टिकट आईडी: PM-002 — ऑफलाइन संग्रह मोड (IndexedDB)
* **प्राथमिकता:** उच्च (High)
* **प्रयास का अनुमान (Effort Estimate):** 13 स्टोरी पॉइंट्स (5 दिन)
* **विवरण:** देहात क्षेत्रों में इंटरनेट की कमजोरी के कारण, संग्रह प्रविष्टियों को ब्राउज़र स्टोरेज (IndexedDB) में ऑफ़लाइन दर्ज करने की सुविधा हो, जो इंटरनेट वापस आते ही स्वतः सिंक हो जाए।
* **स्वीकृति मानदंड (Acceptance Criteria):**
  * इंटरनेट न होने पर प्रविष्टि दर्ज हो और "Pending Sync" का लाल निशान दिखे।
  * कनेक्शन वापस आते ही सारा डेटा सर्वर पर अपलोड हो जाए।

---

### टिकट आईडी: PM-003 — मोबाइल OTP पासवर्ड रीसेट
* **प्राथमिकता:** उच्च (High)
* **प्रयास का अनुमान (Effort Estimate):** 5 स्टोरी पॉइंट्स (2 दिन)
* **विवरण:** ग्राहक पासवर्ड भूलने पर अपने पंजीकृत मोबाइल नंबर पर 6-अंकों का ओटीपी मंगाकर सुरक्षित पासवर्ड बदल सकें।
* **स्वीकृति मानदंड (Acceptance Criteria):**
  * लॉगिन पेज पर "पासवर्ड भूल गए?" लिंक जोड़ें।
  * ओटीपी दर्ज करने पर ही नया पासवर्ड सेट करने का विकल्प मिले।
