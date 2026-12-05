# 🇮🇳 Manoj Mishra India Post Agent Portfolio Portal

<div align="center">

[![Next.js Version](https://img.shields.io/badge/Next.js-14.2.5--turbo-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![Node.js Version](https://img.shields.io/badge/Node.js-v18+-green?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)
[![MongoDB Database](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS Styling](https://img.shields.io/badge/Tailwind-CSS%203-38B2AC?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=for-the-badge)](LICENSE)

*A secure, transparent, and mobile-responsive digital dashboard for tracking post office recurring deposits and cash collections in Pratapgarh.*

[**Explore Documentation Index**](docs/README.md) • [**Agent Manual**](docs/agent_manual_and_guide.md) • [**User Manual**](docs/customer_manual_and_user_guide.md)

</div>

---

## 📖 Project Overview

This repository houses the code for the savings collection portal. The system is designed to replace manual paper ledger books for certified India Post Agent **Manoj Kumar Mishra** (HPO Pratapgarh, Uttar Pradesh). It provides a secure database dashboard where the agent can manage deposits, search accounts, and record neighborhood cash collections, while giving customers an online tracker to view their balances, overdue fines, and maturity goals.

```
                  ┌─────────────────────────────────────┐
                  │          Landing Page UI            │
                  │  (Calculators, Info, Guest view)   │
                  └──────────────────┬──────────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     ▼                               ▼
        ┌─────────────────────────┐     ┌─────────────────────────┐
        │   Customer Dashboard    │     │   Agent Control Panel   │
        │  (Progress dial, list)  │     │ (Collections list, PDF) │
        └────────────┬────────────┘     └────────────┬────────────┘
                     │                               │
                     └───────────────┬───────────────┘
                                     ▼
                        ┌─────────────────────────┐
                        │    Express Server API   │
                        │    (JWT Auth, Logic)    │
                        └────────────┬────────────┘
                                     ▼
                        ┌─────────────────────────┐
                        │     MongoDB Database    │
                        │  (Users, Collections)   │
                        └─────────────────────────┘
```

---

## ⚡ Key System Features

* **Interest Yield Calculator:** Interactive landing page sliders showing returns on Recurring Deposits (RD) and Monthly Income Schemes (MIS) instantly.
* **Auto-Maturity Extensions:** Accounts default to a 60-month term. Paid months $\ge 61$ dynamically scale the account to a 120-month plan.
* **1% Overdue Late Fees:** Auto-calculates late penalties based on the customer's due date.
* **PDF Ledger Parser:** Upload official India Post PDFs directly to sync balances in bulk without erasing client login credentials.
* **Collection Checklist:** Mobile-friendly grid with dropdown month selectors so the agent can quickly log doorstep collections.
* **Lightweight Translations:** Toggle language contexts between English, Hindi, and Hinglish.

---

## 🛠️ Technology Stack

| Component | Framework / Library | Primary Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | Next.js 14.2.5 (App Router) | High performance web page rendering and routing. |
| **Styles & Design** | Tailwind CSS & Framer Motion | Modern layouts with glassmorphic cards and micro-animations. |
| **Font Family** | Outfit & Inter (Google Fonts) | High legibility typographies for numerical tables. |
| **Backend Core** | Node.js Express.js | Core API handling and business logic processing. |
| **Database** | MongoDB & Mongoose | Schema definitions and fast collections indexing. |
| **PDF Parsing** | pdf-parse | Extraction of raw account information from India Post logs. |
| **Reports** | xlsx & jspdf | Generation of downloadable reports (dynamically imported). |
| **Compilation** | Turbopack | Rapid 1s local development compiler hot-reloading. |

---

## 🚀 Quick Start Setup

### Prerequisites
* Node.js v18+ installed.
* Local MongoDB instance running on `mongodb://localhost:27017`.

### 1. Server Configuration & Run
```bash
cd server
npm install

# Setup env configs
echo "PORT=5000\nMONGO_URI=mongodb://127.0.0.1:27017/postoffice\nJWT_SECRET=dev_key" > .env

# Seed Admin credentials (username: admin, password: admin123)
node createAdmin.js

# Launch server
npm start
```

### 2. Client Configuration & Run
```bash
cd ../client
npm install

# Setup local env config
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local

# Launch Next.js dev server with Turbopack compiler
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## 📂 Project Structure Map

```
Root/
├── client/                     # Next.js 14 Web Application
│   ├── app/                    # App routing layout pages
│   ├── components/             # Reusable UI widgets (Navbar, Footer, Charts)
│   └── lib/                    # Language translations & API paths
├── server/                     # Express Node.js Backend API
│   ├── middleware/             # JWT access token validation
│   ├── models/                 # Mongoose schemas (User, Customer, Collection)
│   ├── routes/                 # API controllers (Auth, Collections, Imports)
│   └── utils/                  # Excel imports & PDF parser utilities
└── docs/                       # Complete audit technical documents
```

---

## 🛡️ Security Policy

* **Auth Scope:** Passwords hashed with `bcrypt` (10 salt rounds). JWT authentication enforces strict role checks (RBAC) on all modifications.
* **Session Lifespan:** Secure sessions expire in 2 days.
* **Database Isolation:** Database imports (`import.js`) use bulk write transactions and do not expose passwords.

---

## 🗺️ Roadmap & Future Plans

- [ ] **Twilio SMS / WhatsApp Receipt Alerts:** Automatic message dispatch upon cash collection.
- [ ] **IndexedDB Offline Queue:** Collection updates cached offline and synced automatically.
- [ ] **OCR Image Uploads:** Capture photo of postal receipts and link to customer ledger tables.
