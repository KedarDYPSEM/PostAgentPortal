# Application Flow Document (आवेदन प्रवाह दस्तावेज़)

This document tracks the end-to-end user journeys, process rules, and state transitions of the Manoj Mishra savings collection portal. It uses Mermaid flowcharts and state diagrams to map the logic paths.

यह दस्तावेज़ मनोज मिश्रा बचत संग्रह पोर्टल के एंड-टू-एंड उपयोगकर्ता यात्राओं, प्रक्रिया नियमों और राज्य संक्रमणों (state transitions) को ट्रैक करता है। यह तर्क पथों को मैप करने के लिए मरमेड फ़्लोचार्ट और राज्य आरेखों (state diagrams) का उपयोग करता है।

---

# 🇬🇧 English Version

## 1. User Journey (Customer)
A customer registers, logs in, checks their savings balance, and submits feedback on their portal dashboard.

```mermaid
flowchart TD
    Start([Visit Website]) --> LoginChoice{Login Mode?}
    LoginChoice -->|Direct Login| DirectLogin[Enter Account No & 4-digit PIN]
    LoginChoice -->|Profile Login| ProfileLogin[Enter Mobile & Password]
    
    DirectLogin --> AuthCheck{Auth Valid?}
    ProfileLogin --> AuthCheck
    
    AuthCheck -->|No| ShowError[Show Invalid Login Alert] --> LoginChoice
    AuthCheck -->|Yes| SetToken[Store Session JWT] --> ShowDashboard[Load Customer Dashboard]
    
    ShowDashboard --> Actions{Select Action}
    Actions -->|Link Account| LinkModal[Open Link Account Modal] --> LinkConfirm{Does Account Exist?}
    LinkConfirm -->|Yes| AddToProfile[Map Account to User Profile] --> ShowDashboard
    LinkConfirm -->|No| ShowLinkError[Show Verification Error] --> LinkModal
    
    Actions -->|Feedback| SubmitFeedback[Fill stars & feedback text] --> SendFeedback[Save to Database] --> ShowDashboard
    Actions -->|Log out| ClearSession[Clear localstorage & Token] --> Start
```

## 2. Agent Journey (Admin Operations)
The agent logs in to record physical collections, check dashboard statistics, and export deposit summaries.

```mermaid
flowchart TD
    Login([Agent Login]) --> CheckRole{Verify Admin JWT}
    CheckRole -->|No| Deny[Redirect to Login]
    CheckRole -->|Yes| LoadAdmin[Show Admin Control Panel]
    
    LoadAdmin --> NavChoice{Select Sidebar Section}
    
    NavChoice -->|Collections Tracker| Checklist[Load Collections Page]
    Checklist --> Search{Enter Search Query?}
    Search -->|Yes| FilterTable[Filter records by Name/Account]
    Search -->|No| ShowAll[Show Full List of Accounts]
    
    ShowAll --> TabChoice{Select Status Tab}
    TabChoice -->|Paid| OnlyPaid[Show collected accounts]
    TabChoice -->|Pending| OnlyPending[Show outstanding accounts]
    TabChoice -->|All| ShowAll
    
    OnlyPending --> Collect[Click Collect Cash]
    Collect --> Modal[Open Record Modal] --> SelectMonths[Select paid months 1-12]
    SelectMonths --> ConfirmCollection[Click Confirm Collection]
    ConfirmCollection --> UpdateDB[Backend saves collection & Increments paidMonths] --> Checklist
    
    Checklist --> Export[Click Export Report]
    Export -->|Excel| GenerateXLSX[xlsx library downloads .xlsx sheet]
    Export -->|PDF| GeneratePDF[jspdf-autotable downloads .pdf file]
    
    NavChoice -->|Upload Data| UploadSync[Drag and drop India Post PDF]
    UploadSync --> SyncConfirm{Confirm Database Overwrite?}
    SyncConfirm -->|Yes| ResetLedger[Backend wipes Customer collection & loads new PDF data] --> LoadAdmin
    SyncConfirm -->|No| CancelSync[Cancel import] --> LoadAdmin
```

## 3. State Diagram: Account Collection Cycles
The lifecycle state of a customer account during a monthly cycle:

```mermaid
stateDiagram-v2
    [*] --> AwaitingCash : New Collection Cycle Begins (e.g. June 2026)
    
    AwaitingCash --> Overdue : Due Date Passes without payment
    AwaitingCash --> Paid : Agent records collection for the cycle
    
    Overdue --> Paid : Customer pays installment + late fine (1%)
    
    state Paid {
        [*] --> LockState
        LockState --> [*] : Locked for the cycle
    }
    
    Paid --> AwaitingCash : Reset Action triggered by Admin
    Paid --> [*] : Account reaches max plan limit (Matured)
```

---
---

# 🇮🇳 हिंदी संस्करण (Hindi Version)

## 1. ग्राहक की डिजिटल यात्रा (Customer Journey)
1. **वेबसाइट पर आगमन:** ग्राहक होमपेज खोलता है और लॉगिन मोड चुनता है।
2. **लॉगिन:** पंजीकृत मोबाइल और पासवर्ड, या पुराना 12-अंकों का खाता नंबर और पिन।
3. **डैशबोर्ड:** सफल लॉगिन पर ग्राहक का बचत विवरण प्रगति चक्र (Maturity Progress) के साथ दिखाई देता है।
4. **खाता लिंक करना:** ग्राहक अपना दूसरा डाक खाता जोड़ सकता है।
5. **फीडबैक:** ग्राहक स्टार रेटिंग और टिप्पणी जमा कर सकता है।
6. **लॉगआउट:** सत्र समाप्त करके सुरक्षित बाहर निकलना।

---

## 2. एजेंट की परिचालन यात्रा (Agent Journey)
1. **सुरक्षित लॉगिन:** एजेंट अपना यूजरनेम और पासवर्ड डालकर एडमिन पैनल में प्रवेश करता है।
2. **संग्रह ट्रैकर (Checklist):** एजेंट सूची में किसी भी ग्राहक को नाम या खाता नंबर से खोज सकता है।
3. **किस्त प्रविष्टि:** एजेंट किस्त की अवधि (1-12 महीने) चुनता है और भुगतान की पुष्टि करता है। डेटाबेस में तुरंत अपडेट हो जाता है।
4. **एक्सेल/पीडीएफ डाउनलोड:** एजेंट संपूर्ण संग्रह सूची को एक्सेल या पीडीएफ में डाउनलोड कर सकता है।
5. **डाकघर सिंक (PDF Sync):** आधिकारिक डाकघर की पीडीएफ अपलोड करने पर ग्राहकों की नई देय तिथियां और बैलेंस डेटाबेस में अपडेट हो जाते हैं।

---

## 3. खाता संग्रह चक्र (Account Collection Cycle State)
* **किस्त लंबित (Awaiting Cash):** नए महीने का चक्र शुरू होने पर खाता डिफ़ॉल्ट रूप से लंबित रहता है।
* **अतिदेय (Overdue):** देय तिथि निकल जाने के बाद खाता "अतिदेय" स्थिति में चला जाता है और 1% जुर्माना लागू हो जाता है।
* **जमा (Paid):** नकद प्राप्त होने पर एजेंट प्रविष्टि करता है और खाता उस महीने के लिए लॉक हो जाता है।
* **रीसेट (Reset):** यदि एजेंट प्रविष्टि में गलती करता है, तो रीसेट करने पर खाता वापस लंबित स्थिति में आ जाता है।
* **परिपक्व (Matured):** खाता अवधि पूरी (60 या 120 महीने) होने पर खाता बंद या नवीनीकृत हो जाता है।
