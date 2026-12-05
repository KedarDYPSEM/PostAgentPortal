# Technical Architecture Document (तकनीकी आर्किटेक्चर दस्तावेज़)

This document details the high-level and low-level technical architecture of the Manoj Mishra Savings Collection Portal. It includes component architecture, data flows, deployment paths, and sequence flows illustrated with Mermaid diagrams.

यह दस्तावेज़ मनोज मिश्रा बचत संग्रह पोर्टल के उच्च-स्तरीय और निम्न-स्तरीय तकनीकी आर्किटेक्चर का विवरण देता है। इसमें घटक आर्किटेक्चर, डेटा प्रवाह, परिनियोजन (deployment) पथ और अनुक्रम प्रवाह (sequence flows) शामिल हैं, जिन्हें मरमेड आरेखों (Mermaid diagrams) द्वारा स्पष्ट किया गया है।

---

# 🇬🇧 English Version

## 1. High-Level Architecture
The system is built on a standard 3-tier architecture:
1. **Presentation Layer (Frontend Client):** Next.js 14 Web Application styled with Tailwind CSS, utilizing Framer Motion animations. Operates as a single-page app (SPA) once client-side routes load.
2. **Application Layer (Backend Server):** Node.js and Express API server handling routing, token validation, parsing services, and business rules.
3. **Database Layer (Data Storage):** MongoDB instance storing collections, user logins, linked accounts, feedback submissions, and ledger data.

```mermaid
flowchart TD
    User([Customer / Agent Client]) <-->|HTTPS| NextJS[Next.js Client App]
    NextJS <-->|JSON REST APIs / JWT| ExpressServer[Express.js Server API]
    ExpressServer <-->|Mongoose ODM| MongoDatabase[(MongoDB Database)]
```

### Component Details
* **Frontend Hosting:** Next.js is configured for client-side rendering (`use client`) on dynamic routes, making it highly portable.
* **Authentication:** Stateless token exchange. JWT credentials are sent via the `Authorization: Bearer <TOKEN>` header for API verification.
* **Third Party Integrations:** Uses browser-side `jspdf` and `xlsx` modules loaded dynamically for client-side PDF/Excel export.

---

## 2. Low-Level Architecture

### Backend Component Directory

```mermaid
classDiagram
    class Server {
        +index.js (App Boot)
    }
    class Routes {
        +authRoutes.js
        +adminAuth.js
        +collectionRoutes.js
        +customerRoutes.js
        +importRoutes.js
        +paymentRoutes.js
    }
    class Middleware {
        +auth.js (JWT validation)
    }
    class Models {
        +User.js
        +Admin.js
        +Customer.js
        +Collection.js
        +LinkedAccount.js
        +Feedback.js
    }
    class Utilities {
        +pdfParser.js (India Post PDF parse)
        +maturity.js (Maturity logic)
        +customerImport.js (Import normalization)
    }
    
    Server --> Routes
    Routes --> Middleware
    Routes --> Models
    Routes --> Utilities
```

### Event Flow: Cash Collection Recording

```mermaid
sequenceDiagram
    autonumber
    actor Agent as HPO Agent
    participant UI as Collections Checklist (Next.js)
    participant API as Collection Routes (Express)
    participant DB as MongoDB (Mongoose)

    Agent->>UI: Select Months (e.g. 3m) & Click Confirm
    UI->>API: POST /api/collections/record (accountNo, monthsToPay, cycle)
    Note over API: Middleware verifies JWT (Admin Role)
    API->>DB: Find Customer & Check if already paid this cycle
    DB-->>API: Customer record
    Note over API: Calculate fine (1%) & total cash received
    Note over API: Shift maturity target if months exceed 60
    API->>DB: Save Collection log & Increment Customer paidMonths
    DB-->>API: Saved successfully
    API-->>UI: Return 200 OK + Updated Checklist Item
    UI->>Agent: Refresh stats cards & change status indicator to Paid
```

### Deployment Architecture

```mermaid
flowchart LR
    Browser([Client Browser]) -->|DNS / HTTPS| Vercel[Vercel Serverless / CDN]
    Vercel -->|Client Assets / NextJS| Browser
    Browser -->|API Calls / REST| VPSHost[Node.js VPS Host]
    VPSHost -->|Internal Port 5000| Express[Express Web Server]
    Express -->|Atlas Connection| MongoDBCloud[(MongoDB Atlas Cloud Database)]
```

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. उच्च-स्तरीय आर्किटेक्चर (High-Level Architecture)
यह प्रणाली एक मानक 3-स्तरीय (3-tier) संरचना पर आधारित है:
1. **प्रस्तुति परत (Frontend Client):** Next.js 14 वेब एप्लीकेशन जो यूजर इंटरफेस प्रदान करता है।
2. **अनुप्रयोग परत (Backend Server):** Node.js और Express API सर्वर जो व्यावसायिक नियमों, डेटा सत्यापन और प्रमाणीकरण का प्रबंधन करता है।
3. **डेटाबेस परत (Database Layer):** MongoDB डेटाबेस जो ग्राहकों, खातों, संग्रह रिकॉर्ड और लॉगिन प्रोफाइल की जानकारी को सुरक्षित रूप से संग्रहीत करता है।

---

## 2. निम्न-स्तरीय आर्किटेक्चर (Low-Level Architecture)

### फ़ाइल संरचना और परस्पर संबंध
* **सर्वर कोर (`index.js`):** एपीआई सर्वर बूट करता है और डेटाबेस से कनेक्शन स्थापित करता है।
* **राउट्स (`routes/`):** लॉगिन, पंजीकरण, कलेक्शन रिकॉर्ड करने और पीडीएफ सिंक करने के राउट्स को संभालते हैं।
* **मॉडल (`models/`):** डेटाबेस संग्रहों (जैसे Customer, User, Collection) का प्रतिनिधित्व करते हैं।
* **यूटिलिटीज (`utils/`):** गणितीय गणना (जैसे maturity.js) और डेटा पार्सिंग (pdfParser.js) कार्यों को संभालते हैं।

### इवेंट फ्लो: नकद संग्रह प्रविष्टि (Cash Collection Flow)
1. एजेंट चेकलिस्ट पर जाकर किस्त के महीने चुनता है और भुगतान की पुष्टि करता है।
2. फ़्रंटएंड ऐप बैकएंड एपीआई को अनुरोध भेजता है।
3. एडमिन मिडलवेयर टोकन की वैधता जांचता है।
4. डेटाबेस में ग्राहक का खाता विवरण चेक होता है।
5. विलंब शुल्क और कुल प्राप्त नकद राशि की गणना होती है।
6. डेटाबेस में किस्त संख्या जोड़ी जाती है और देय तिथि को आगे बढ़ाया जाता है।
7. सफल प्रविष्टि के बाद फ़्रंटएंड पर रिकॉर्ड का रंग हरा (Paid) हो जाता है।

### परिनियोजन संरचना (Deployment Infrastructure)
* **फ़्रंटएंड क्लाइंट:** Vercel क्लाउड होस्टिंग पर होस्टेड है ताकि रीयल-टाइम लोडिंग तेज़ हो सके।
* **बैकएंड एपीआई:** Node.js VPS सर्वर पर होस्टेड है।
* **डेटाबेस:** MongoDB Atlas क्लाउड क्लस्टर पर सुरक्षित डेटा स्टोरेज।
