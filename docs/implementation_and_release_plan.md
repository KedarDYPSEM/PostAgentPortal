# Implementation & Release Plan (कार्यान्वयन और रिलीज योजना)

This document details the software development lifecycle plan, sprint timelines, risk assessment, and production release guidelines for the savings collection portal. It includes both English and Hindi versions.

यह दस्तावेज़ बचत संग्रह पोर्टल के लिए सॉफ्टवेयर विकास जीवन चक्र योजना, स्प्रिंट समय-सीमा, जोखिम मूल्यांकन और उत्पादन रिलीज दिशानिर्देशों का विवरण देता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Sprint Plan

```mermaid
gantt
    title Manoj Mishra Portal Roadmap
    dateFormat  YYYY-MM-DD
    section Sprint 1: Setup & Import
    Database Schemas & PDF Parser   :active, s1_1, 2026-06-01, 4d
    Admin Base Controls & Uploads   :s1_2, after s1_1, 3d
    section Sprint 2: Portal Dashboards
    Responsive Dashboard Layouts    :s2_1, 2026-06-08, 4d
    Profile Setup & Account Links   :s2_2, after s2_1, 3d
    section Sprint 3: Business Logic
    Maturity Scaling & late fines   :s3_1, 2026-06-15, 4d
    Collections & Resets            :s3_2, after s3_1, 3d
    section Sprint 4: Performance
    Dynamic PDF/XLSX Exporters       :s4_1, 2026-06-22, 4d
    Security Audit & Hardening      :s4_2, after s4_1, 3d
```

### Sprint 1: Setup & Import Engine (1 Week)
* Database Schema setup, admin commands, and custom PDF parsing integration.

### Sprint 2: Core Dashboards & Responsiveness (1 Week)
* Customer login, multi-account registration, mobile layouts, progress dials.

### Sprint 3: Business Logic & Collections checklist (1 Week)
* Collections checklists, 60/120 month scaling rules, 1% late fee schedules.

### Sprint 4: Exporters, Security & Optimization (1 Week)
* Dynamic imports for PDF/Excel builders, production build compilation under Turbopack.

---

## 2. Major Milestones
1. **Milestone 1 (Ingestion):** Admin can sync ledger balances using the India Post PDF.
2. **Milestone 2 (Dashboards):** Customers can switch accounts and see maturity milestones.
3. **Milestone 3 (Operations):** Agent checklist, collections recording, late fine updates.
4. **Milestone 4 (Release):** Successful production build and PM2 process deployment.

---

## 3. Security Risk Assessment

| Risk Description | Severity | Likelihood | Mitigation Action |
| :--- | :---: | :---: | :--- |
| **PDF Format Drift** | Medium | Medium | Validate PDF schema on upload; throw user-friendly error alerts. |
| **Concurrency Conflicts** | Low | Low | DB unique compound indexes prevent double collection entries. |
| **Session Highjacking** | High | Low | Token expiry set to 2 days, secure authorization headers. |

---

## 4. Production Release Checklist
* [ ] Verify `.env` variables have secure keys (`JWT_SECRET`, `MONGO_URI`).
* [ ] Ensure database unique compound indexes are active.
* [ ] Run successful client compile command: `npm run build`.
* [ ] Enforce SSL/TLS certificates for both client and server domains.
* [ ] Change default seed password in settings panel.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. स्प्रिंट योजना (Sprint Plan)
* **स्प्रिंट 1: सेटअप और पीडीएफ पार्सर (सप्ताह 1)**
  * डेटाबेस स्कीमा तैयार करना, एडमिन क्रेडेंशियल्स सेट करना और पीडीएफ डेटा रीडिंग इंजन का निर्माण।
* **स्प्रिंट 2: ग्राहक और एजेंट डैशबोर्ड (सप्ताह 2)**
  * मोबाइल-अनुकूल लेआउट, परिपक्वता प्रगति चक्र, लॉगिन और प्रोफाइल पंजीकरण।
* **स्प्रिंट 3: व्यावसायिक नियम और संग्रह ट्रैकर (सप्ताह 3)**
  * 60/120 महीने की अवधि का विस्तार, 1% जुर्माना दर गणना और कलेक्शन चेकलिस्ट।
* **स्प्रिंट 4: प्रदर्शन और सुरक्षा अनुकूलन (सप्ताह 4)**
  * भारी रिपोर्ट जनरेटरों के लिए डायनेमिक इम्पोर्ट्स, सुरक्षा ऑडिट, लाइव परिनियोजन (Deployment)।

---

## 2. मुख्य मील के पत्थर (Major Milestones)
* **मील का पत्थर 1 (डेटा आयात):** पीडीएफ फाइल द्वारा डाक खातों का डेटा सिंक होना।
* **मील का पत्थर 2 (डैशबोर्ड):** ग्राहकों को अपने डैशबोर्ड पर सही मैच्योरिटी लक्ष्यों का दिखाई देना।
* **मील का पत्थर 3 (परिचालन):** एजेंट द्वारा नकद संग्रह रिकॉर्ड करने और रसीद जेनरेट करने की सुविधा।
* **मील का पत्थर 4 (रिलीज):** लाइव वीपीएस (VPS) पर सर्वर का सफलतापूर्वक चलना।

---

## 3. जोखिम मूल्यांकन (Risk Assessment)
* **डाकघर पीडीएफ प्रारूप में बदलाव:** यदि डाकघर पीडीएफ का लेआउट बदलता है, तो पार्सर त्रुटि दे सकता है। *निवारण:* अपलोड के समय प्रारूप सत्यापन संदेश दिखाना।
* **सत्र सुरक्षा (Session Hijacking):** टोकन चोरी होने का खतरा। *निवारण:* टोकन को सुरक्षित हेडर के साथ भेजना और लॉगआउट पर मेमोरी से टोकन मिटाना।

---

## 4. प्रोडक्शन रिलीज चेकलिस्ट (Production Checklist)
* [ ] सत्यापित करें कि पर्यावरण चर (`JWT_SECRET`, `MONGO_URI`) सही रूप से सेट हैं।
* [ ] डेटाबेस में यूनिक इंडेक्स सक्रिय हैं।
* [ ] क्लाइंट बिल्ड सफलतापूर्वक संकलित होता है (`npm run build`)।
* [ ] सर्वर और क्लाइंट डोमेन पर SSL प्रमाणपत्र सक्रिय है।
* [ ] सेटिंग्स पैनल में डिफ़ॉल्ट एडमिन पासवर्ड बदल दिया गया है।
