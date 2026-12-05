# Agent Manual & Guide (अभिकर्ता निर्देशिका)

This operational manual is prepared for certified India Post Agent Manoj Kumar Mishra and helper assistants.

यह निर्देशिका अधिकृत डाक एजेंट मनोज कुमार मिश्रा और उनके सहायकों के लिए तैयार की गई है।

---

# 🇬🇧 English Version

## 1. Agent Portal Access
To manage collections, customer directories, and upload files:
1. Open the home page and click on **[Agent Login]** in the top navigation bar.
2. Enter your administrative username (default: `admin`) and your secure password.
3. Click **[Agent Secure Login]**.

`[SCREENSHOT: Agent Secure Login Portal]`

---

## 2. Managing Monthly Cash Collections
The collection checklist screen (`/admin/collections`) is your primary screen when collecting cash deposits in the neighborhood.
1. Navigate to the **Collections** section from the sidebar.
2. The page loads all customers and defaults to the current month cycle (e.g. `2026-06`).
3. **Finding a Customer:** Use the **Search Bar** at the top. Type in the customer's name or their 12-digit account number. The list filters instantly.
4. **Recording Payment:**
   * Look at the customer row.
   * Under the **Months** dropdown column, select the number of months the customer is paying for (defaults to `1 month`).
   * Review the automatically calculated payment amount.
   * Click **[✓ Collect Cash]**. The row updates immediately, changing color to emerald green and shifting status to "Paid/Collected".
5. **Undoing mistakes:** If you accidentally click collect on the wrong user, click the **[Reset]** button in the actions column. This moves the account back to "Awaiting cash" status.

`[SCREENSHOT: Admin Collections Checklist with Search and Dropdowns]`

---

## 3. Uploading India Post PDF Ledger Lists
When you receive your official monthly printed ledger sheets from HPO Pratapgarh, you can sync all customer balances at once:
1. Go to the **Upload Ledger** tab on the sidebar.
2. Select the **PDF Mode** option.
3. Click **[Choose File]** and upload the official PDF file exported from the India Post Agent Portal.
4. Click **[Sync Ledger Database]**.
5. **What happens:** The server scans the PDF, extracts all 12-digit accounts, updates active balances, recalculates due dates, and deletes inactive accounts. *Customer login profiles and password link maps are preserved.*

`[SCREENSHOT: Admin Upload Page showing PDF/Excel Uploader]`

---

## 4. Resetting Customer Passwords
If a customer loses their portal password, you can reset it for them:
1. Go to the **User Profiles** screen.
2. Find the user's name and click **[Reset Password]**.
3. Type the new password and click **[Confirm]**. Inform the customer of their new temporary credentials.

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. एजेंट पोर्टल में प्रवेश (लॉग इन)
कलेक्शन, कस्टमर लिस्ट और फाइल अपलोड करने के लिए:
1. होम पेज खोलें और ऊपर नेविगेशन बार में **[Agent Login]** पर क्लिक करें।
2. अपना यूजरनेम (डिफ़ॉल्ट: `admin`) और पासवर्ड दर्ज करें।
3. **[Agent Secure Login]** पर क्लिक करें।

`[स्क्रीनशॉट: एजेंट सुरक्षित लॉग इन पोर्टल]`

---

## 2. मासिक नकद संग्रह (Cash Collection) प्रबंधित करना
कलेक्शन चेकलिस्ट स्क्रीन (`/admin/collections`) नकद संग्रह रिकॉर्ड करने का मुख्य साधन है:
1. साइडबार से **Collections** अनुभाग पर जाएं।
2. यह सूची डिफ़ॉल्ट रूप से वर्तमान महीने के चक्र (जैसे `2026-06`) के लिए लोड होती है।
3. **ग्राहक खोजना:** सबसे ऊपर दिए गए **सर्च बार** का उपयोग करें। ग्राहक का नाम या 12-अंकों का खाता नंबर टाइप करें। सूची तुरंत फ़िल्टर हो जाएगी।
4. **भुगतान रिकॉर्ड करना:**
   * ग्राहक के नाम के आगे **Months** ड्रॉपडाउन से चुनें कि वह कितने महीने का पैसा दे रहे हैं (डिफ़ॉल्ट 1 महीना होता है)।
   * जमा राशि की जांच करें।
   * **[✓ Collect Cash]** बटन पर क्लिक करें। पंक्ति का रंग हरा हो जाएगा और स्थिति "Paid / Collected" में बदल जाएगी।
5. **गलती सुधारना (Reset):** यदि आपने गलती से किसी गलत ग्राहक का कलेक्शन टिक कर दिया है, तो **[Reset]** बटन पर क्लिक करें। इससे स्थिति वापस "Awaiting cash" (लंबित) हो जाएगी।

`[स्क्रीनशॉट: कलेक्शन चेकलिस्ट और सर्च बार]`

---

## 3. डाकघर PDF लेजर लिस्ट अपलोड करना
जब आपको प्रतापगढ़ प्रधान डाकघर से मासिक खातों की सूची (PDF) मिलती है, तो आप सभी का बैलेंस एक साथ अपडेट कर सकते हैं:
1. साइडबार से **Upload Ledger** टैब पर जाएं।
2. **PDF Mode** चुनें।
3. **[Choose File]** पर क्लिक करके डाकघर पोर्टल से डाउनलोड की गई PDF फाइल चुनें।
4. **[Sync Ledger Database]** पर क्लिक करें।
5. **प्रभाव:** सिस्टम पूरी PDF को स्कैन करेगा, सभी 12-अंकों के खातों को खोजेगा, उनके बैलेंस को अपडेट करेगा और नई देय तिथियां तय करेगा। *ग्राहकों के लॉग इन प्रोफाइल और पासवर्ड सुरक्षित रहेंगे।*

`[स्क्रीनशॉट: पीडीएफ अपलोड और डेटाबेस सिंक]`

---

## 4. ग्राहकों के पासवर्ड बदलना
यदि कोई ग्राहक अपना पासवर्ड भूल जाता है, तो आप उसे बदल सकते हैं:
1. साइडबार से **User Profiles** स्क्रीन पर जाएं।
2. ग्राहक का नाम खोजें और **[Reset Password]** पर क्लिक करें।
3. नया पासवर्ड डालें और **[Confirm]** पर क्लिक करें।
