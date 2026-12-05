# Developer Onboarding Document (डेवलपर ऑनबोर्डिंग गाइड)

This document serves as the onboarding guide and reference manual for developers maintaining the Manoj Mishra savings collections codebase. It includes both English and Hindi versions.

यह दस्तावेज़ मनोज मिश्रा बचत संग्रह कोडबेस को बनाए रखने वाले डेवलपर्स के लिए ऑनबोर्डिंग गाइड और संदर्भ मैनुअल के रूप में कार्य करता है। इसमें अंग्रेजी और हिंदी दोनों संस्करण शामिल हैं।

---

# 🇬🇧 English Version

## 1. Local Repository Installation
To boot the application locally, clone the repository and install packages:

```powershell
# Clone code
cd Root

# Install Server API packages
cd server
npm install

# Install Client UI packages
cd ../client
npm install
```

---

## 2. Environment Configurations

#### Server environment variables (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/postoffice
JWT_SECRET=secure_session_key_1234
```

#### Client environment variables (`client/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 3. Seed Commands & Server Run
Before starting, seed the default administrator credentials:

```powershell
cd server
node createAdmin.js   # Inserts default admin username/password
npm start             # Starts server API on http://localhost:5000
```

To run the Next.js frontend developer compiler:
```powershell
cd client
npm run dev           # Starts Next.js Turbopack on http://localhost:3000
```

---

## 4. Coding Conventions & Git Flow
* **File Naming:** React components must use PascalCase (e.g. `CircularProgress.tsx`), standard page folders must use lowercase kebab-case.
* **Variable Names:** CamelCase for variables (`areNamesSimilar`), UPPERCASE for constants (`API_URL`).
* **Branch Strategy:** Developers must branch off the `develop` staging branch. Direct pushes to `main` are blocked. Every Pull Request requires a successful `npm run build` compilation check and one code reviewer approval.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. स्थानीय सेटअप और स्थापना (Local Setup)
परियोजना को अपने कंप्यूटर पर सेटअप करने के लिए:

```powershell
# सर्वर पैकेज इंस्टॉल करें
cd server
npm install

# क्लाइंट पैकेज इंस्टॉल करें
cd ../client
npm install
```

---

## 2. पर्यावरण चर कॉन्फ़िगरेशन (Env Files)

#### सर्वर फाइल (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/postoffice
JWT_SECRET=secure_session_key_1234
```

#### क्लाइंट फाइल (`client/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 3. एडमिन सेटअप और रन कमांड (Run Server)
डेटाबेस में शुरुआती एडमिन प्रोफाइल लोड करने के लिए सर्वर फ़ोल्डर में कमांड चलाएं:

```powershell
cd server
node createAdmin.js   # डिफ़ॉल्ट एडमिन क्रेडेंशियल्स जोड़ता है (admin / admin123)
npm start             # एपीआई सर्वर शुरू (http://localhost:5000)
```

क्लाइंट साइड डेवलपमेंट सर्वर शुरू करने के लिए:
```powershell
cd client
npm run dev           # टर्बोपैक कंपाइलर रन (http://localhost:3000)
```

---

## 4. कोडिंग मानक और गिट वर्कफ़्लो (Coding Standards)
* **फ़ाइल नामकरण:** रिएक्ट कंपोनेंट के नाम PascalCase (जैसे `Stats.tsx`) और पेज फ़ोल्डरों के नाम lowercase kebab-case में होने चाहिए।
* **गिट शाखाएँ:** कोड हमेशा `develop` शाखा से बाहर निकाला जाना चाहिए। उत्पादन शाखा (`main`) में सीधे पुश प्रतिबंधित है। हर बदलाव (Pull Request) को पास होने के लिए सफल बिल्ड और कोड समीक्षा की आवश्यकता होती है।
* **उत्पादन बिल्ड:** लाइव सर्वर पर पुश करने से पहले `npm run build` का परीक्षण करें।
