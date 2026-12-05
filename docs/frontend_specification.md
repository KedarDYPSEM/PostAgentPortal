# Frontend Specification Document (फ़्रंटएंड विशिष्टता दस्तावेज़)

This document outlines the client-side Next.js 14 architecture, component design systems, state persistence, routing layouts, and performance compilation configurations. It includes both English and Hindi versions.

यह दस्तावेज़ क्लाइंट-साइड Next.js 14 आर्किटेक्चर, घटक डिज़ाइन सिस्टम, स्टेट पर्सिस्टेंस, राउटिंग लेआउट और परफॉर्मेंस कंपाइलेशन कॉन्फ़िगरेशन का वर्णन करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Routing Architecture
The client application utilizes the **Next.js 14 App Router** (`client/app/`) structure to separate public content, secure customer dashboards, and admin utilities.

```
client/app/
├── globals.css                # Global styling & Tailwind directives
├── layout.tsx                 # Root layout wrapping Navbar, Footer, and I18n
├── page.tsx                   # Main Landing Page / Scheme Calculator
├── login/
│   └── page.tsx               # Customer Login page
├── register/
│   └── page.tsx               # Customer Profile Registration
├── dashboard/
│   └── page.tsx               # Customer Portfolio Viewer
├── admin-login/
│   └── page.tsx               # Agent Portal Login Gate
└── admin/
    ├── layout.tsx             # Sidebar layout wrapper for admin panel
    ├── page.tsx               # Admin command analytics dashboard
    ├── collections/
    │   └── page.tsx           # Cash collection tracking checklist
    ├── customers/
    │   └── page.tsx           # Customer ledger directories
    ├── users/
    │   └── page.tsx           # Registered user profile mappings
```

---

## 2. Reusable UI Components
Modularity is maintained by isolating components under `client/components/`:
* **`CircularProgress.tsx`:** Renders the SVG maturity progression circle based on paid month tallies.
* **`Chart.tsx`:** A Recharts UI component plotting savings trends.
* **`Navbar.tsx` & `Footer.tsx`:** Global wrappers offering route access, language toggles, and legal policies popups.

---

## 3. Localization & Translation State (`client/lib/i18n.tsx`)
The interface leverages a lightweight context provider supporting three locales:
* `en` (English)
* `hi` (Hindi)
* `lh` (Hinglish / Local dialect)
Users choose their preference via the header dropdown, which updates state and persists their selection in browser `localStorage`.

---

## 4. Performance Hardening & Compiler Settings
* **Turbopack Compiler:** Local dev executes via `next dev --turbo` which cuts down hot reload times to less than 1s.
* **Dynamic Import Strategy:** Exporter modules `jspdf` and `xlsx` are dynamically loaded on-demand within action handlers using direct `await import()` statements. This keeps the initial client-side JS bundle under 250KB and prevents static pre-rendering build errors.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. राउटिंग और स्क्रीन प्रवाह (Next.js App Router)
क्लाइंट साइड पर Next.js 14 ऐप राउटर का उपयोग किया गया है:
* **मुख्य पेज (`/`):** सार्वजनिक होमपेज और डाक बचत कैलकुलेटर।
* **लॉगिन और पंजीकरण (`/login`, `/register`):** ग्राहक लॉगिन और प्रोफाइल पंजीकरण।
* **ग्राहक डैशबोर्ड (`/dashboard`):** बचत प्रगति और मासिक पासबुक विवरण।
* **एडमिन पैनल (`/admin`):** संग्रह सूची (collections), ग्राहक सूची (customers) और डेटा अपलोड।

---

## 2. पुनः प्रयोज्य घटक (UI Components)
* **`CircularProgress.tsx`:** एक सुंदर गोल चक्र जो दिखाता है कि किस्तें कितनी प्रतिशत जमा हुई हैं (Maturity Progress Circle)।
* **`Chart.tsx`:** बचत वृद्धि दर को दिखाने वाला ग्राफ (Recharts)।
* **`Navbar.tsx` / `Footer.tsx`:** भाषा बदलने का बटन, ऑफिस का पता, और गोपनीयता नीतियां।

---

## 3. बहुभाषी भाषा प्रणाली (I18n Localization)
* **समर्थित भाषाएँ:** अंग्रेज़ी (`en`), हिंदी (`hi`) और हिंग्लिश (`lh`)।
* **संचालन:** `I18nProvider` पूरे ऐप में सक्रिय रहता है। भाषा बदलते ही यूआई में टेक्स्ट तुरंत बदल जाता है और उपयोगकर्ता की चुनी हुई भाषा को स्थानीय स्टोरेज (`localStorage`) में सुरक्षित रखा जाता है।

---

## 4. गति और अनुकूलन (Performance Optimization)
* **टर्बोपैक (Turbopack):** `next dev --turbo` द्वारा विकास सर्वर शुरू किया जाता है, जिससे फ़ाइल लोड होने में 1 सेकंड से कम समय लगता है।
* **डायनेमिक लोडिंग:** भारी-भरकम पीडीएफ और एक्सेल निर्यात मॉड्यूल (`jspdf`, `xlsx`) केवल तब लोड होते हैं जब उपयोगकर्ता "डाउनलोड" पर क्लिक करता है। इससे वेबसाइट की प्रारंभिक लोडिंग बहुत तेज़ हो जाती है।
* **एसईओ औरrobots:** प्रत्येक पेज के लिए आवश्यक शीर्षक, विवरण और कीवर्ड जोड़े गए हैं ताकि गूगल सर्च में वेबसाइट सबसे ऊपर आ सके।
