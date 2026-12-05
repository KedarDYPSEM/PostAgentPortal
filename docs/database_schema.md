# Database Schema Documentation (डेटाबेस स्कीमा दस्तावेज़)

This document describes the schema architecture, entity relationships, indexes, constraints, migrations, and backup configurations for the MongoDB database. It includes both English and Hindi versions.

यह दस्तावेज़ मोंगोडीबी (MongoDB) डेटाबेस के लिए स्कीमा आर्किटेक्चर, इकाई संबंधों (entity relationships), अनुक्रमणिका (indexes), बाधाओं (constraints), माइग्रेशन और बैकअप कॉन्फ़िगरेशन का वर्णन करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ LINKED-ACCOUNT : "owns"
    USER ||--o{ FEEDBACK : "submits"
    CUSTOMER ||--o{ LINKED-ACCOUNT : "linked_to"
    CUSTOMER ||--o{ COLLECTION : "has"
    CUSTOMER ||--o{ MESSAGE : "receives"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string phone UK
        string password
        string role
    }

    CUSTOMER {
        ObjectId _id PK
        string name
        string phone UK "accountNo"
        string scheme
        number monthlyAmount
        number paidMonths
        number durationMonths
        date dueDate
        date maturityDate
        string status
    }

    LINKED-ACCOUNT {
        ObjectId _id PK
        ObjectId userId FK
        string accountNo
    }

    COLLECTION {
        ObjectId _id PK
        string accountNo UK
        string customerName
        number monthlyAmount
        number monthsPaid
        number amountReceived
        stringArray monthsList
        string collectionCycle UK "YYYY-MM"
        date collectedAt
    }
```

---

## 2. Collection Schemas & Data Types

### User Schema (`models/User.js`)
* `name`: String, required.
* `email`: String, required, unique, lowercase.
* `phone`: String, required, unique (mobile contact).
* `password`: String, required (hashed).
* `role`: String, default: `"customer"`.

### Customer Schema (`models/Customer.js`)
* `name`: String, required.
* `phone`: String, required, unique (used as 12-digit India Post accountNo).
* `scheme`: String, default: `"RD"`.
* `monthlyAmount`: Number, default: 0.
* `paidMonths`: Number, default: 0.
* `durationMonths`: Number, default: 60.
* `totalAmount`: Number, default: 0.
* `dueDate`: Date.
* `maturityDate`: Date.
* `status`: String, default: `"Running"`.

### Collection Schema (`models/Collection.js`)
* `accountNo`: String, required.
* `customerName`: String, required.
* `monthlyAmount`: Number, required.
* `monthsPaid`: Number, required, default: 1.
* `amountReceived`: Number, required.
* `monthsList`: [String], required.
* `collectionCycle`: String, required (format: `YYYY-MM`).
* `collectedAt`: Date, default: `Date.now`.

---

## 3. Database Indexes
* **`LinkedAccount` compound index:** `{ userId: 1, accountNo: 1 }` (unique) — Prevents mapping duplicate account numbers to the same user profile.
* **`Collection` compound index:** `{ accountNo: 1, collectionCycle: 1 }` (unique) — Prevents recording duplicate collection entries for the same account in the same monthly cycle.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. स्कीमा संग्रह और संरचना (Collections list)

### क. उपयोगकर्ता तालिका (User Schema)
यह तालिका ग्राहकों के सुरक्षा प्रोफाइल (लॉगिन विवरण) को सुरक्षित करती है।
* **`name` (नाम):** स्ट्रिंग, अनिवार्य।
* **`email` (ईमेल):** स्ट्रिंग, अनिवार्य, यूनिक।
* **`phone` (संपर्क मोबाइल):** स्ट्रिंग, अनिवार्य, यूनिक।
* **`password` (पासवर्ड):** एन्क्रिप्टेड पासवर्ड।
* **`role` (भूमिका):** डिफ़ॉल्ट `"customer"`।

### ख. ग्राहक बहीखाता तालिका (Customer Schema)
डाकघर बहीखाते से सिंक की गई मुख्य जानकारी।
* **`phone` (खाता संख्या):** 12-अंकों का खाता नंबर, यूनिक।
* **`name` (खाताधारक):** धारक का नाम।
* **`monthlyAmount` (मासिक किस्त):** प्रति माह जमा होने वाली राशि।
* **`paidMonths` (जमा महीने):** कुल जमा किए गए महीने।
* **`dueDate` (देय तिथि):** अगली किस्त जमा करने की तिथि।
* **`maturityDate` (परिपक्वता तिथि):** खाता पूरा होने की तिथि।

### ग. संग्रह लॉग तालिका (Collection Schema)
मासिक नकद प्राप्तियों का इतिहास।
* **`accountNo` (खाता संख्या):** आवर्ती जमा खाता नंबर।
* **`monthsPaid` (भुगतान महीने):** किस्त अवधि (जैसे 1, 2, 3 महीने)।
* **`amountReceived` (प्राप्त कुल राशि):** मासिक किस्त * महीनों की संख्या।
* **`collectionCycle` (संग्रह चक्र):** वर्ष और महीना (जैसे `2026-06`)।

---

## 2. डेटाबेस इंडेक्स (Indexes)
डेटा सुरक्षा और तेज़ गति सुनिश्चित करने के लिए इंडेक्स सेट किए गए हैं:
1. **खाता लिंक इंडेक्स:** `{ userId: 1, accountNo: 1 }` — यह सुनिश्चित करता है कि एक ग्राहक का एक ही खाता संख्या दो बार लिंक न हो।
2. **मासिक संग्रह लॉक इंडेक्स:** `{ accountNo: 1, collectionCycle: 1 }` — यह सुनिश्चित करता है कि एक महीने के चक्र में एक ही खाता नंबर के लिए दो अलग-अलग नकद संग्रह प्रविष्टि (Duplicate Entries) न हो सकें।
