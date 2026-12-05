# UI / UX Design Document (यूआई/यूएक्स डिज़ाइन दस्तावेज़)

This document provides a comprehensive analysis of the UI/UX design system, screen flow architecture, accessibility status, and recommended visual improvements for the Manoj Mishra India Post Agent Portal. It includes both English and Hindi versions.

यह दस्तावेज़ मनोज मिश्रा इंडिया पोस्ट एजेंट पोर्टल के यूआई/यूएक्स डिज़ाइन सिस्टम, स्क्रीन प्रवाह आर्किटेक्चर, एक्सेसिबिलिटी स्थिति और अनुशंसित दृश्य सुधारों का एक व्यापक विश्लेषण प्रदान करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Design System & Brand Identity
The system uses a curated design palette inspired by the official **India Post identity** (Saffron/Red and Yellow/Gold) combined with modern digital SaaS interfaces (deep slate backdrops, card glassmorphism, and clear status accents).

### Typography
* **Primary Font Face:** `Outfit` (Google Fonts) — a geometric sans-serif that provides a clean, premium, and friendly look.
* **Secondary Font Face:** `Inter` — utilized for data-heavy tables, forms, and numerical representations where absolute readability is required.
* **Weights:** `300` (Light), `400` (Regular), `500` (Medium), `600` (Semi-Bold), `700` (Bold), `800` (Extra Bold).

### Color Palette & Psychology
We employ specific, tailored colors to evoke feelings of safety, trust, and transparency, which are critical when managing family savings.

* **Brand Primary (Post Office Red - `#DC2626`):** Reflects connection with official Government of India Post Office.
* **Brand Secondary (Premium Amber - `#F59E0B`):** Reflects gold, savings growth, maturity, and financial security.
* **Success / Paid (Vibrant Emerald - `#10B981`):** Used for "On Track" or "Paid" status. Evokes peace of mind.
* **Overdue / Alert (Alert Rose/Red - `#EF4444`):** Used for "Overdue" status, immediately warning about penalties.
* **Background Dark (Slate Charcoal - `#0F172A`):** Premium glassmorphism base for dashboard layouts.
* **Surface Cards (Glass Slate - `#1E293B`):** Modern translucent cards with `backdrop-filter: blur`.

### Spacing & Grid System
* **Grid:** Standard 12-column responsive grid system.
* **Paddings:** Standardised on standard Tailwind tokens (`p-4` for mobile, `p-6` for desktop/tablet cards).
* **Borders:** Soft borders with `rounded-2xl` ($16\text{px}$) for cards and `rounded-lg` ($8\text{px}$) for buttons.

---

## 2. Screen-by-Screen Documentation

### A. Main Public Landing Page (`/`)
* **Purpose:** Public portfolio portal. Introduces Agent Manoj Mishra, displays official post office scheme information (RD, MIS, FD), calculator tools, customer stats, and reviews.
* **Call to Action (CTA) Buttons:**
  * `[REGISTER NOW]` -> redirects to `/register`
  * `[PORTAL LOGIN]` -> redirects to `/login`
  * `[📞 CALL AGENT]` -> initiates phone call to Manoj Mishra.
* **User Actions:** Adjusting sliders to estimate maturity amounts; toggling language between English, Hindi, and Hinglish.

### B. Customer Registration (`/register`)
* **Purpose:** Allows a new customer to register their mobile profile and link one or more existing post office accounts.
* **Call to Action (CTA) Buttons:**
  * `[CREATE ACCOUNT & LINK PORTFOLIO]`
  * `[ALREADY REGISTERED? LOG IN]`
* **Validation Rules:** Password must be $\ge 6$ characters; account numbers must be exactly 12 digits.

### C. Customer Dashboard (`/dashboard`)
* **Purpose:** Detailed view of customer accounts, payments paid, overdue, and maturity counters.
* **Call to Action (CTA) Buttons:**
  * `[DOWNLOAD PDF PORTFOLIO]` -> downloads dynamic customer account summary.
  * `[SUBMIT REVIEW]` -> registers feedback.

### D. Admin Dashboard / Analytics (`/admin`)
* **Purpose:** Agent command center. Offers high-level insights on accounts, collection progress for the month, and warnings.
* **Call to Action (CTA) Buttons:**
  * `[GO TO COLLECTION CHECKLIST]`
  * `[UPLOAD LEDGER PDF]`

### E. Admin Collection Checklist (`/admin/collections`)
* **Purpose:** Fast tracking of cash collected in the neighborhood.
* **Call to Action (CTA) Buttons:**
  * `[✓ COLLECT CASH]` -> records payment for the account in the current cycle.
  * `[RESET]` -> undoes collection.

---

## 3. Accessibility Audit (WCAG Compliance)
* **Keyboard Navigation:** Every interactive button, input field, and menu item has a high-contrast focus outline (`focus-visible:ring-2`).
* **Screen Reader Support:** Correct semantic tags used throughout the project (`<main>`, `<header>`, `<footer>`, `<section>`). Interactive elements contain detailed `aria-label` screen descriptions.
* **Color Contrast:** Contrast ratio conforms to WCAG AA standard ($4.5:1$ ratio). Status is never indicated by color alone (always accompanied by text and icon).

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. डिज़ाइन सिस्टम और ब्रांड पहचान
सिस्टम में आधिकारिक **भारतीय डाक पहचान** (केसरिया/लाल और पीला/सोना) से प्रेरित रंगों का उपयोग किया गया है, जो आधुनिक डिजिटल सॉस (SaaS) इंटरफेस (डीप स्लेट बैकड्रॉप्स, कार्ड ग्लासमोर्फिज्म) के साथ जुड़ा हुआ है।

### टाइपोग्राफी (Typography)
* **प्राथमिक फ़ॉन्ट (Primary Font):** `Outfit` (गूगल फ़ॉन्ट्स) — एक ज्यामितीय सेन्स-सेरिफ़ फ़ॉन्ट जो साफ़ और प्रीमियम लुक प्रदान करता है।
* **द्वितीयक फ़ॉन्ट (Secondary Font):** `Inter` — डेटा-भारी तालिकाओं, तालिकाओं और संख्यात्मक प्रतिनिधित्व के लिए उपयोग किया जाता है।

### रंग पैलेट और उनका प्रभाव (Colors)
* **मुख्य लाल (Post Office Red - `#DC2626`):** आधिकारिक सरकारी विभाग (भारतीय डाक) से जुड़ाव दर्शाता है।
* **एम्बर / पीला (Gold/Amber - `#F59E0B`):** सुरक्षित बचत वृद्धि, स्वर्ण और परिपक्वता को दर्शाता है।
* **सफलता / जमा रंग (Emerald Green - `#10B981`):** "जमा" या "ऑन ट्रैक" स्थिति के लिए प्रयुक्त। शांति का प्रतीक।
* **चेतावनी रंग (Alert Red - `#EF4444`):** "अतिदेय" (Overdue) किस्तों और जुर्माने के लिए।
* **बैकग्राउंड डार्क (Slate Charcoal - `#0F172A`):** आधुनिक डार्क-मोड और डैशबोर्ड पृष्ठभूमि के लिए।

---

## 2. प्रमुख स्क्रीन का विवरण (Screens Documentation)

### क. मुख्य सार्वजनिक लैंडिंग पेज (`/`)
* **उद्देश्य:** ग्राहकों को एजेंट मनोज मिश्रा के बारे में बताना, डाक योजनाओं (RD, FD, MIS) की जानकारी देना और ब्याज कैलकुलेटर प्रदान करना।
* **मुख्य बटन (CTA):**
  * `[REGISTER NOW]` (पंजीकरण करें)
  * `[PORTAL LOGIN]` (लॉगिन करें)
  * `[📞 CALL AGENT]` (एजेंट को कॉल करें)

### ख. ग्राहक पंजीकरण (`/register`)
* **उद्देश्य:** ग्राहकों को अपना प्रोफाइल बनाने और 12-अंकों के डाक खातों को जोड़ने की सुविधा देना।
* **मुख्य बटन (CTA):**
  * `[CREATE ACCOUNT & LINK PORTFOLIO]` (खाता बनाएं और लिंक करें)
* **सत्यापन नियम:** पासवर्ड न्यूनतम 6 अक्षरों का होना चाहिए; खाता संख्या ठीक 12 अंकों की होनी चाहिए।

### ग. ग्राहक डैशबोर्ड (`/dashboard`)
* **उद्देश्य:** भुगतान किए गए महीनों की संख्या, देय तिथि और प्रगति चक्र दिखाना।
* **मुख्य बटन (CTA):**
  * `[DOWNLOAD PDF PORTFOLIO]` (खाता सारांश पीडीएफ डाउनलोड करें)
  * `[SUBMIT REVIEW]` (प्रतिक्रिया भेजें)

### घ. एजेंट संग्रह चेकलिस्ट (`/admin/collections`)
* **उद्देश्य:** नकद संग्रह को तेज़ी से दर्ज करना।
* **मुख्य बटन (CTA):**
  * `[✓ COLLECT CASH]` (संग्रह दर्ज करें)
  * `[RESET]` (रीसेट करें)

---

## 3. एक्सेसिबिलिटी ऑडिट (WCAG Compliance)
* **कीबोर्ड नेविगेशन:** हर बटन और इनपुट फ़ील्ड पर कीबोर्ड फोकस आउटलाइन दी गई है।
* **स्क्रीन रीडर सपोर्ट:** दृष्टिबाधित उपयोगकर्ताओं के लिए सभी इमेज में `alt` टेक्स्ट और सभी बटनों पर `aria-label` प्रदान किया गया है।
* **कलर कंट्रास्ट:** टेक्स्ट और बैकग्राउंड का कंट्रास्ट अनुपात WCAG AA मानकों ($4.5:1$) के अनुरूप है।
