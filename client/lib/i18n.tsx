"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useSettings } from "@/lib/settings";

export type Locale = "en" | "hi" | "lh";

type I18nContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, replacements?: Record<string, string | number>) => string;
};

const translations = {
  en: {
    admin: {
      dashboard: "Dashboard",
      customers: "Customers",
      collections: "Collections",
      users: "Users",
      feedbacks: "Feedbacks",
      upload: "Upload Data",
      settings: "Settings",
      logout: "Logout",
      workspace: "Admin Workspace",
    },
    navbar: {
      adminLogin: "Agent Login",
      customerLogin: "Customer Login",
      logout: "Sign Out",
      languageSelect: "Language",
      dashboard: "My Dashboard",
      brandTitle: "Manoj Mishra",
      brandSub: "Authorized India Post Agent",
    },
    footer: {
      brandSub: "We help you save your money safely with official Government of India post office schemes. We serve families in Pratapgarh.",
      servicesTitle: "Our Services",
      quickLinks: "Quick Navigation",
      visitOffice: "Visit Our Office",
      officeTime: "Mon - Sat: 10:00 AM – 4:00 PM",
      trustQuote: '"Dak Sewa, Jan Sewa"',
      trustDesc: "Authorized Post Office Agent. Your money is 100% safe.",
      directionsBtn: "GET DIRECTIONS →",
      privacyPolicy: "Privacy Policy",
      termsAndConditions: "Terms & Conditions",
      cookiePolicy: "Cookie Policy",
      dataUsagePolicy: "Data Usage Policy",
      refundPolicy: "Refund Policy",
      acknowledgementBtn: "Ok, Close",
      legalHeader: "Policies & Terms",
      selectDoc: "Select Document",
      bottomText: "Manoj Kumar Mishra • Post Office Agent",
      privacyText1: "1. Safe and Private: We keep your account details, savings amount, and payments safe. No one else can see them.",
      privacyText2: "2. Safe Login: You can view your account details only by entering your registered mobile number and password.",
      privacyText3: "3. No Sharing: We never share your phone number, name, or account details with anyone else.",
      privacyText4: "4. Automatic Logout: We use secure cookies to keep you logged in. They close automatically when you sign out.",
      termsText1: "1. 100% Government Guarantee: All schemes (RD, MIS, FD) are official post office savings plans backed by the Government of India. Your money is 100% safe.",
      termsText2: "2. Agent Support: Manoj Kumar Mishra is an authorized agent of the Head Post Office, Pratapgarh. He collects monthly savings from your home, deposits them at the post office, and updates your passbook.",
      termsText3: "3. Receipts: Always check your printed receipt or passbook entry for every payment made through the agent.",
      termsText4: "4. Government Rules: Interest rates and rules are decided by the Government of India.",
      cookieText1: "1. Cookies: We use cookies to keep you logged in and save your settings.",
      cookieText2: "2. Privacy: We do not use advertising or tracking cookies.",
      dataText1: "1. Use of Data: We use your phone number and account details only to show your savings online and send reminders.",
      dataText2: "2. Retention: Your profile details are saved securely. You can delete them anytime you want.",
      refundText1: "1. Refund Rules: Refunds and withdrawals follow standard Post Office rules at Head Post Office Pratapgarh.",
      refundText2: "2. Zero Fees: The agent service is completely free. 100% of your money goes directly into your savings account.",
    },
    home: {
      hero: {
        badge: "Post Office Agent Services",
        title: "Secure Savings,",
        titleAccent: "Guaranteed Government Returns",
        subtitle: "Helping families in Pratapgarh save money safely with risk-free Post Office plans. Check your RD, MIS balance and updates online.",
        callAgent: "📞 Call Agent",
        explore: "See Schemes",
        yearsService: "Years of Service",
        activePortfolios: "Active Accounts",
        govtGuarantee: "Govt Safe",
      },
      stats: {
        customers: "Customers Helped",
        accounts: "Accounts Saved",
        rd: "RD Accounts",
        fd: "FD Accounts",
      },
      agentSection: {
        badge: "Message from your agent",
        title: "Over 20 Years of Trusted Service",
        quote: '"My duty as your post office agent is to keep your savings safe and growing. For over 20 years, I have helped families save money, handle all paperwork, and collect monthly deposits from their doorstep."',
        bullet1Title: "Instant Passbook Updates",
        bullet1Desc: "Every deposit is recorded immediately in Post Office records.",
        bullet2Title: "Doorstep Savings Pick-up",
        bullet2Desc: "We collect cash from your home and give printed receipts.",
        bullet3Title: "Government Approved Agent",
        bullet3Desc: "We work directly under official Post Office rules.",
        bullet4Title: "Guaranteed Interest",
        bullet4Desc: "Safe and high returns set by the government.",
        timings: "Mon - Sat: 10:00 AM - 4:00 PM",
      },
      trustGrid: {
        badge: "Why Trust Us?",
        title: "100% Safe Government Investment",
        desc: "Unlike other investments, your money here is 100% safe and protected by government rules.",
      },
      servicesIndex: {
        badge: "Official Post Office Plans",
        title: "All Savings Plans",
        desc: "Choose a plan and calculate your interest returns.",
        calculateRoi: "Calculate Returns →",
      },
      reviews: {
        badge: "Customer Reviews",
        title: "What Our Customers Say",
        desc: "Real feedback from families in Pratapgarh.",
        loading: "Loading reviews...",
        writeReview: "Write a Review",
        writeReviewSub: "Share your experience about our service.",
        yourRating: "Your Rating",
        yourReview: "Your Message",
        placeholder: "Write your feedback here...",
        submitBtn: "Submit Review",
        submittingBtn: "Sending...",
        loginToReview: "Please log in to write a review.",
        signInBtn: "🔑 Sign In to Your Account",
      },
      portal: {
        title: "Check Your Balance",
        desc: "Enter details to see your savings balance.",
        phoneLabel: "Phone or Account Number",
        phonePlaceholder: "Enter mobile or account number",
        passwordLabel: "Password or PIN",
        passwordSub: "PIN: Last 4 digits of account number",
        passwordPlaceholder: "Enter PIN or password",
        loginSubmitBtn: "See Account Details",
        loggingInBtn: "Checking...",
        sslNote: "🔒 Secure Login",
        activeCustomer: "Active User",
        activeScheme: "Active Plan",
        monthlyInstallment: "Monthly Deposit",
        totalLedger: "Total Savings",
        nextDue: "Next Due Date",
        dashboardBtn: "Go to Dashboard",
        signOutBtn: "Sign Out",
      },
      calculator: {
        schemeLabel: "Select Savings Plan",
        installmentLabel: "Monthly Deposit",
        depositLabel: "One-Time Deposit",
        durationLabel: "Time Period",
        interestRate: "Interest Rate",
        maturityValue: "Maturity Value",
        monthlyIncome: "Monthly Income",
        interestEarned: "Interest Earned",
        whatsappBtn: "💬 Start this plan via WhatsApp",
      },
    },
    login: {
      title: "Welcome Back",
      subtitle: "Access your accounts managed by Manoj Kumar Mishra.",
      phoneLabelDirect: "Account Number",
      phoneLabelProfile: "Registered Mobile Number",
      passwordLabelDirect: "4-Digit PIN",
      passwordLabelProfile: "Profile Password",
      passwordSubDirect: "PIN is the last 4 digits of your account number.",
      passwordSubProfile: "Minimum 6 characters.",
      submitBtn: "Log In",
      submittingBtn: "Signing in...",
      noAccount: "Don't have a profile?",
      registerLink: "Create Profile",
      directTab: "Quick Account View",
      profileTab: "Profile Login",
      directDesc: "Log in with 1 Account Number and its last 4 digits as PIN.",
      profileDesc: "Log in with your registered mobile number and password.",
      pinPlaceholder: "Last 4 digits of Account Number",
      passwordPlaceholderProfile: "Enter password",
      phonePlaceholderDirect: "Enter 10-digit Account Number",
      phonePlaceholderProfile: "Enter 10-digit mobile number",
    },
    register: {
      title: "Create Profile",
      subtitle: "Link your accounts under Manoj Mishra agent services to see them online.",
      nameLabel: "Full Name",
      emailLabel: "Email Address",
      phoneLabel: "Registered Mobile Number",
      passwordLabel: "Create Password",
      accountNoLabel: "Savings Account Number(s)",
      accountNoSub: "Your accounts must exist in our system. Click '+' to add more than one.",
      submitBtn: "Create Profile & Link Accounts",
      submittingBtn: "Registering...",
      alreadyRegistered: "Already registered?",
      loginLink: "Log In",
    },
    dashboard: {
      welcome: "Hello, {name}",
      subtitle: "Your accounts are safely managed by Post Office Agent Manoj Kumar Mishra (Head Post Office, Pratapgarh).",
      totalAccounts: "Total Linked Accounts",
      activeAccounts: "Active Accounts",
      unifiedSavings: "Total savings amount",
      unifiedInstallment: "Monthly savings amount",
      accountDetails: "Account Details",
      unlinkBtn: "Unlink",
      addAccountBtn: "Add Another Account",
      remainingTarget: "Remaining Amount",
      monthsLeft: "{months} months left",
      monthsPaid: "{months} months paid",
      maturityCompletion: "Savings Progress",
      progressText: "You have completed {percent}% of your savings.",
      overdueText: "⚠️ Payment late. Please contact Manoj Mishra.",
      dueInDays: "📅 Next payment due in {days} days.",
      metadataTitle: "Account Details",
      accountNo: "Account Number",
      scheme: "Savings Plan",
      monthlyContrib: "Monthly Deposit",
      nextDue: "Next Due Date",
      estMaturity: "Maturity Date",
      status: "Account Status",
      submitFeedback: "Send Feedback",
      feedbackDesc: "Your feedback helps us make the service better.",
      yourRating: "Rating",
      yourMessage: "Your Message",
      messagePlaceholder: "Write your message here...",
      charsLeft: "{chars}/200 chars",
      submitReviewBtn: "Send Review",
      submittingReviewBtn: "Submitting...",
      feedbackSuccess: "Thank you for your feedback!",
      callAgent: "📞 Call Agent",
      whatsapp: "💬 WhatsApp",
      logout: "Logout",
      noAccounts: "No accounts found. Please add an account to see details.",
      linkModalTitle: "Add Savings Account",
      linkModalSub: "Enter account number and holder's exact name as written in passbook.",
      holderNameLabel: "Account Holder Name",
      holderNamePlaceholder: "Exact Name in Passbook",
      cancel: "Cancel",
      linkConfirm: "Add Account",
      linking: "Linking...",
    },
  },
  hi: {
    admin: {
      dashboard: "डैशबोर्ड",
      customers: "ग्राहक सूची",
      collections: "किस्त संग्रह",
      users: "यूज़र प्रोफाइल",
      feedbacks: "फीडबैक समीक्षा",
      upload: "पीडीएफ अपलोड",
      settings: "सेटिंग्स",
      logout: "लॉगआउट",
      workspace: "अभिकर्ता कार्यक्षेत्र",
    },
    navbar: {
      adminLogin: "एजेंट लॉगिन",
      customerLogin: "ग्राहक लॉगिन",
      logout: "लॉग आउट",
      languageSelect: "भाषा",
      dashboard: "मेरा डैशबोर्ड",
      brandTitle: "मनोज मिश्रा",
      brandSub: "अधिकृत भारतीय डाक एजेंट",
    },
    footer: {
      brandSub: "पारदर्शी, सरकार समर्थित निवेश सलाहकार सेवाएं प्रदान करने के लिए समर्पित। प्रतापगढ़ में हर परिवार के लिए एक सुरक्षित वित्तीय भविष्य सुनिश्चित करना।",
      servicesTitle: "प्रदान की जाने वाली सेवाएं",
      quickLinks: "त्वरित नेविगेशन",
      visitOffice: "हमारे कार्यालय आएं",
      officeTime: "सोम - शनि: सुबह 10:00 - शाम 4:00",
      trustQuote: '"डाक सेवा, जन सेवा"',
      trustDesc: "संचार मंत्रालय, भारत सरकार के तहत अधिकृत एजेंट। आपका निवेश 100% सुरक्षित है।",
      directionsBtn: "दिशा-निर्देश प्राप्त करें →",
      privacyPolicy: "गोपनीयता नीति",
      termsAndConditions: "नियम और शर्तें",
      cookiePolicy: "कुकी नीति",
      dataUsagePolicy: "डेटा उपयोग नीति",
      refundPolicy: "वापसी नीति",
      acknowledgementBtn: "स्वीकार करें और बंद करें",
      legalHeader: "कानूनी दस्तावेज और नीतियां",
      selectDoc: "दस्तावेज़ चुनें",
      bottomText: "मनोज कुमार मिश्रा • प्रमाणित वित्तीय एजेंट",
      privacyText1: "1. डेटा एन्क्रिप्शन: आपकी बचत बहीखाता जानकारी, जमा राशि और भुगतान इतिहास को कड़ाई से गोपनीय रखा जाता है। सर्वर पर सभी डेटा ट्रांसमिशन एसएसएल (SSL) द्वारा एन्क्रिप्ट किया जाता है।",
      privacyText2: "2. अधिकृत पहुंच: ग्राहक बहीखाता विवरण केवल आपके पंजीकृत टेलीफोन नंबर और विशिष्ट खाता क्रेडेंशियल के सत्यापन के माध्यम से ऑनलाइन सुलभ हैं।",
      privacyText3: "3. शून्य तृतीय-पक्ष साझाकरण: आपकी व्यक्तिगत पहचान, संपर्क नंबर और लेनदेन विवरण कभी भी किसी बाहरी पक्ष या विपणन एजेंसियों के साथ साझा या बेचे नहीं जाते हैं।",
      privacyText4: "4. सुरक्षा सुरक्षा उपाय: सुरक्षा प्रमाणीकरण बनाए रखने के लिए आपके ब्राउज़र में संग्रहीत सत्र टोकन स्वचालित रूप से समाप्त हो जाते हैं।",
      termsText1: "1. सरकारी सुरक्षा समर्थन: प्रबंधित सभी निवेश योजनाएं (आवर्ती जमा, मासिक आय योजना, सावधि जमा) भारतीय डाक, भारत सरकार के आधिकारिक बचत कार्यक्रम हैं। आपके निवेश पर 100% संप्रभु सरकारी गारंटी है।",
      termsText2: "2. अधिकृत एजेंट की भूमिका: मनोज कुमार मिश्रा प्रतापगढ़ मुख्य डाकघर के एक प्रमाणित एजेंट के रूप में कार्य करते हैं। एजेंट घर पर दस्तावेज जमा करने, पासबुक अपडेट और मासिक योगदान के संग्रह की सुविधा प्रदान करते हैं।",
      termsText3: "3. लेनदेन सत्यापन: एजेंट के माध्यम से की गई प्रत्येक जमा राशि के साथ मुख्य डाकघर प्रतापगढ़ द्वारा जारी एक आधिकारिक रसीद या पासबुक प्रविष्टि होनी चाहिए।",
      termsText4: "4. ब्याज दरें: बचत योजनाओं की ब्याज दरें और नियम भारत सरकार के वित्त मंत्रालय द्वारा समय-समय पर स्थापित नियमों द्वारा शासित होते हैं।",
      cookieText1: "1. तकनीकी कुकीज़: हम आपकी सक्रिय सत्र क्रेडेंशियल, सुरक्षा टोकन और भाषा प्राथमिकताओं को बनाए रखने के लिए आवश्यक कुकीज़ और लोकलस्टोरेज का उपयोग करते हैं।",
      cookieText2: "2. विश्लेषिकी और प्रदर्शन: हम उपयोगकर्ता की गोपनीयता और गति को प्राथमिकता देते हैं और कोई बाहरी विज्ञापन कुकीज़ एम्बेड नहीं करते हैं।",
      dataText1: "1. उद्देश्य: हम केवल भुगतान अनुस्मारक प्रदान करने और डिजिटल पासबुक प्रविष्टियों को प्रदर्शित करने के लिए संपर्क विवरण और जुड़े खाता नंबर एकत्र करते हैं।",
      dataText2: "2. डेटा प्रतिधारण: हैशेड लॉगिन पासवर्ड और प्रोफ़ाइल डेटा स्थायी रूप से संग्रहीत किए जाते हैं जब तक कि प्रोफ़ाइल हटाने का अनुरोध न किया जाए।",
      refundText1: "1. आधिकारिक नियम: चूंकि जमा सीधे भारतीय डाक योजनाओं में जमा किए जाते हैं, इसलिए सभी वापसी, समयपूर्व बंद करने या निकासी के अनुरोधों को मुख्य डाकघर प्रतापगढ़ में भौतिक रूप से निष्पादित किया जाना चाहिए।",
      refundText2: "2. शून्य शुल्क: एजेंट कोई सेवा शुल्क नहीं लेता है। एकत्रित धन का 100% उपयोगकर्ता के खाते में जमा किया जाता है।",
    },
    home: {
      hero: {
        badge: "भारतीय डाक प्रमाणित एजेंट सेवाएं",
        title: "सुरक्षित बचत,",
        titleAccent: "गारंटीड सरकारी रिटर्न",
        subtitle: "प्रतापगढ़ में परिवारों को जोखिम मुक्त भारतीय डाक योजनाओं के साथ विश्वसनीय भविष्य बनाने में मदद करना। अपने आवर्ती जमा (RD), मासिक आय योजनाओं (MIS) को प्रबंधित करें और ऑनलाइन लेजर से सीधे अपडेट देखें।",
        callAgent: "📞 सीधे एजेंट को कॉल करें",
        explore: "योजनाएं देखें",
        yearsService: "वर्षों का अनुभव",
        activePortfolios: "सक्रिय खाते",
        govtGuarantee: "सरकारी गारंटी",
      },
      stats: {
        customers: "संतुष्ट ग्राहक",
        accounts: "बचत खाते",
        rd: "आरडी पोर्टफोलियो",
        fd: "एफडी पोर्टफोलियो",
      },
      agentSection: {
        badge: "आपके सलाहकार का संदेश",
        title: "डाक सेवा, जन सेवा — 20 से अधिक वर्षों की विश्वसनीय सेवा",
        quote: '"प्रतापगढ़ मुख्य डाकघर में एक अधिकृत बचत एजेंट के रूप में, मेरा मुख्य कर्तव्य आपकी गाढ़ी कमाई की पूर्ण सुरक्षा और निरंतर विकास सुनिश्चित करना है। दो दशकों से अधिक समय से, मैंने सैकड़ों परिवारों को भारतीय डाक बचत योजनाएं खोलने और प्रबंधित करने में मदद की है, कागजी कार्रवाई को आसान बनाया है और घर बैठे संग्रह की सुविधा दी है।"',
        bullet1Title: "पासबुक बहीखाता ऑडिट",
        bullet1Desc: "प्रत्येक जमा राशि तुरंत मुख्य डाकघर की पुस्तकों में दर्ज की जाती है।",
        bullet2Title: "घर पर जमा सेवा",
        bullet2Desc: "मुद्रित रसीद के साथ भुगतान का भौतिक संग्रह और पासबुक अपडेट।",
        bullet3Title: "सरकारी अधिकृत पोर्टल",
        bullet3Desc: "भारतीय डाक प्रणाली के दिशानिर्देशों के साथ सीधा एकीकरण।",
        bullet4Title: "गारंटीड ब्याज दरें",
        bullet4Desc: "वित्त मंत्रालय द्वारा सीधे प्रदान किए जाने वाले चक्रवृद्धि रिटर्न।",
        timings: "सोम - शनि: सुबह 10:00 - शाम 4:00",
      },
      trustGrid: {
        badge: "हम पर भरोसा क्यों करें?",
        title: "100% जोखिम-मुक्त सरकारी निवेश",
        desc: "अस्थिर शेयर बाजारों के विपरीत, भारतीय डाक जमा पूरी तरह से सुरक्षित हैं, जो संप्रभु कानून द्वारा संरक्षित हैं।",
      },
      servicesIndex: {
        badge: "आधिकारिक भारतीय डाक योजनाएं",
        title: "निवेश योजनाओं की निर्देशिका",
        desc: "हमारी विभिन्न सरकारी बचत श्रेणियों से दरों की जांच और गणना करें।",
        calculateRoi: "ब्याज दर गणना →",
      },
      reviews: {
        badge: "ग्राहकों की आवाज़",
        title: "ग्राहकों के प्रशंसापत्र और प्रतिक्रिया",
        desc: "प्रतापगढ़ में खाताधारकों द्वारा साझा की गई वास्तविक समीक्षाएं।",
        loading: "ग्राहक समीक्षाएं लोड हो रही हैं...",
        writeReview: "अपनी समीक्षा छोड़ें",
        writeReviewSub: "मनोज मिश्रा के साथ अपने निवेश प्रबंधन का अनुभव साझा करें।",
        yourRating: "आपकी रेटिंग",
        yourReview: "आपका संदेश",
        placeholder: "अपनी प्रतिक्रिया यहां लिखें...",
        submitBtn: "समीक्षा सबमिट करें",
        submittingBtn: "भेजा जा रहा है...",
        loginToReview: "समीक्षा प्रकाशित करने के लिए ग्राहक लॉगिन आवश्यक है।",
        signInBtn: "🔑 पोर्टल से लॉगिन करें",
      },
      portal: {
        title: "खाता स्थिति देखें",
        desc: "अपनी बचत देखने के लिए अपना विवरण दर्ज करें।",
        phoneLabel: "फ़ोन नंबर / खाता संख्या",
        phonePlaceholder: "पंजीकृत मोबाइल नंबर या खाता संख्या",
        passwordLabel: "पासवर्ड / पिन (PIN)",
        passwordSub: "पिन: खाता संख्या के अंतिम 4 अंक",
        passwordPlaceholder: "पासवर्ड या 4 अंकों का पिन दर्ज करें",
        loginSubmitBtn: "खाता विवरण देखें",
        loggingInBtn: "जांच की जा रही है...",
        sslNote: "🔒 सुरक्षित SSL सीधा सत्यापन",
        activeCustomer: "सक्रिय ग्राहक",
        activeScheme: "सक्रिय योजना",
        monthlyInstallment: "मासिक जमा",
        totalLedger: "कुल जमा राशि",
        nextDue: "अगली देय तिथि",
        dashboardBtn: "लाइव डैशबोर्ड पर जाएं",
        signOutBtn: "साइन आउट",
      },
      calculator: {
        schemeLabel: "बचत योजना चुनें",
        installmentLabel: "मासिक जमा",
        depositLabel: "एकमुश्त जमा",
        durationLabel: "समय अवधि",
        interestRate: "ब्याज दर",
        maturityValue: "परिपक्वता राशि",
        monthlyIncome: "मासिक भुगतान",
        interestEarned: "ब्याज आय",
        whatsappBtn: "💬 व्हाट्सएप से योजना शुरू करें",
      },
    },
    login: {
      title: "लॉगिन करें",
      subtitle: "प्रमाणित सलाहकार मनोज कुमार मिश्रा द्वारा प्रबंधित अपने भारतीय डाक बचत खाते को देखने के लिए लॉगिन करें।",
      phoneLabelDirect: "खाता संख्या",
      phoneLabelProfile: "पंजीकृत मोबाइल नंबर",
      passwordLabelDirect: "4 अंकों का पिन (PIN)",
      passwordLabelProfile: "प्रोफ़ाइल पासवर्ड",
      passwordSubDirect: "पिन आपकी खाता संख्या के अंतिम 4 अंक हैं।",
      passwordSubProfile: "न्यूनतम 6 अक्षर।",
      submitBtn: "खाता एक्सेस करें",
      submittingBtn: "लॉगिन किया जा रहा है...",
      noAccount: "ऑनलाइन प्रोफाइल नहीं है?",
      registerLink: "नया प्रोफाइल रजिस्टर करें",
      directTab: "सीधा खाता देखें",
      profileTab: "प्रोफ़ाइल लॉगिन",
      directDesc: "केवल 1 खाता संख्या और उसके अंतिम 4 अंकों का पिन डालकर जल्दी से देखें।",
      profileDesc: "अपने पंजीकृत मोबाइल नंबर और पासवर्ड का उपयोग करके लॉगिन करें।",
      pinPlaceholder: "खाता संख्या के अंतिम 4 अंक",
      passwordPlaceholderProfile: "अपना प्रोफ़ाइल पासवर्ड दर्ज करें",
      phonePlaceholderDirect: "10 अंकों की खाता संख्या दर्ज करें",
      phonePlaceholderProfile: "10 अंकों का मोबाइल नंबर दर्ज करें",
    },
    register: {
      title: "नया प्रोफाइल बनाएं",
      subtitle: "मनोज मिश्रा की डाकघर सेवाओं के तहत अपने खातों को एक सुरक्षित सुरक्षा पहचान से जोड़ें।",
      nameLabel: "पूरा नाम",
      emailLabel: "ईमेल पता",
      phoneLabel: "पंजीकृत मोबाइल नंबर",
      passwordLabel: "पासवर्ड बनाएं",
      accountNoLabel: "डाकघर बचत खाता संख्या (संख्याएं)",
      accountNoSub: "खाता रिकॉर्ड में होना चाहिए। एक से अधिक खाता जोड़ने के लिए '+' दबाएं।",
      submitBtn: "रजिस्टर करें और खाता जोड़ें",
      submittingBtn: "पंजीकरण किया जा रहा है...",
      alreadyRegistered: "पहले से पंजीकृत हैं?",
      loginLink: "लॉगिन पर वापस जाएं",
    },
    dashboard: {
      welcome: "नमस्ते, {name}",
      subtitle: "मुख्य डाकघर प्रतापगढ़ के प्रमाणित एजेंट श्री मनोज कुमार मिश्रा द्वारा सुरक्षित रूप से प्रबंधित पोर्टफोलियो।",
      totalAccounts: "कुल जुड़े खाते",
      activeAccounts: "सक्रिय खाते",
      unifiedSavings: "कुल जमा राशि",
      unifiedInstallment: "मासिक बचत राशि",
      accountDetails: "खाता विवरण",
      unlinkBtn: "हटाएं",
      addAccountBtn: "अन्य खाता जोड़ें",
      remainingTarget: "शेष राशि",
      monthsLeft: "{months} महीने शेष",
      monthsPaid: "{months} महीने भुगतान किए",
      maturityCompletion: "बचत की स्थिति",
      progressText: "आपने अपनी बचत का {percent}% लक्ष्य पूरा कर लिया है।",
      overdueText: "⚠️ किस्त बकाया है। कृपया एजेंट मनोज मिश्रा से संपर्क करें।",
      dueInDays: "📅 अगला जमा {days} दिनों में देय है।",
      metadataTitle: "खाता जानकारी",
      accountNo: "खाता संख्या",
      scheme: "निवेश योजना",
      monthlyContrib: "मासिक जमा",
      nextDue: "अगली देय तिथि",
      estMaturity: "परिपक्वता तिथि",
      status: "खाता स्थिति",
      submitFeedback: "प्रतिक्रिया सबमिट करें",
      feedbackDesc: "आपकी राय हमें सेवा और एजेंट सहायता को बेहतर बनाने में मदद करती है।",
      yourRating: "रेटिंग",
      yourMessage: "आपका संदेश",
      messagePlaceholder: "अपने अनुभव या सुझाव के बारे में लिखें...",
      charsLeft: "{chars}/200 वर्ण",
      submitReviewBtn: "प्रतिक्रिया भेजें",
      submittingReviewBtn: "भेजा जा रहा है...",
      feedbackSuccess: "आपकी बहुमूल्य प्रतिक्रिया के लिए धन्यवाद!",
      callAgent: "📞 कॉल करें",
      whatsapp: "💬 व्हाट्सएप",
      logout: "लॉग आउट",
      noAccounts: "कोई खाता नहीं मिला। कृपया अपना पोर्टफोलियो देखने के लिए एक खाता जोड़ें।",
      linkModalTitle: "बचत खाता जोड़ें",
      linkModalSub: "खाता संख्या और पासबुक में दर्ज सही नाम दर्ज करें।",
      holderNameLabel: "खाताधारक का नाम",
      holderNamePlaceholder: "पासबुक के अनुसार नाम",
      cancel: "रद्द करें",
      linkConfirm: "पोर्टल से लिंक करें",
      linking: "जोड़ा जा रहा है...",
    },
  },
  lh: {
    admin: {
      dashboard: "Dashboard",
      customers: "Customers",
      collections: "Collections",
      users: "Users",
      feedbacks: "Feedbacks",
      upload: "Upload Data",
      settings: "Settings",
      logout: "Logout",
      workspace: "Admin Workspace",
    },
    navbar: {
      adminLogin: "Agent Login",
      customerLogin: "Customer Login",
      logout: "Log Out",
      languageSelect: "Language",
      dashboard: "Mera Dashboard",
      brandTitle: "Manoj Mishra",
      brandSub: "Authorized India Post Agent",
    },
    footer: {
      brandSub: "Transparent aur government-backed investment advisory services. Pratapgarh ke har family ke secure savings ke liye committed.",
      servicesTitle: "Hamari Services",
      quickLinks: "Quick Navigation",
      visitOffice: "Visit Our Office",
      officeTime: "Mon - Sat: 10:00 AM – 4:00 PM",
      trustQuote: '"Dak Sewa, Jan Sewa"',
      trustDesc: "Ministry of Communications, Govt of India ke authorized agent. Aapka investment 100% safe hai.",
      directionsBtn: "GET DIRECTIONS →",
      privacyPolicy: "Privacy Policy",
      termsAndConditions: "Terms & Conditions",
      cookiePolicy: "Cookie Policy",
      dataUsagePolicy: "Data Usage Policy",
      refundPolicy: "Refund Policy",
      acknowledgementBtn: "Acknowledge & Close",
      legalHeader: "Legal Documents & Policies",
      selectDoc: "Select Document",
      bottomText: "Manoj Kumar Mishra • Certified Financial Agent",
      privacyText1: "1. Data Encryption: Aapki savings ledger details aur transaction history completely confidential rakhi jati hai. Server transmission SSL ke through secure aur encrypted hota hai.",
      privacyText2: "2. Authorized Access: Customer ledger check karne ke liye registered mobile number aur personal password verify karna mandatory hai.",
      privacyText3: "3. Zero Third-Party Sharing: Aapki personal identity, contact details ya portfolio details kisi bhi third-party ya marketing agency ke sath share nahi ki jati.",
      privacyText4: "4. Security Safeguards: Browser ke cookies/localStorage me session tokens temporarily save hote hain aur logout ya expiry par automatically clear ho jate hain.",
      termsText1: "1. Government Security Backing: RD, MIS aur FD official India Post programs hain, jinhe Government of India back karti hai. Inme aapka investment 100% safe hai.",
      termsText2: "2. Role of the Authorized Agent: Manoj Kumar Mishra Head Post Office Pratapgarh ke certified agent hain, jo doorstep collection, document submission aur passbook updates me help karte hain.",
      termsText3: "3. Transaction Verification: Agent ko diye gaye har deposit ke bad official, computer-generated India Post receipt ya HPO Pratapgarh stamped passbook entry check karein.",
      termsText4: "4. Interest Rates: Savings schemes ke interest rates aur closure rules Ministry of Finance, Government of India ke current guidelines se decide hote hain.",
      cookieText1: "1. Technical Cookies: Hum session status, language settings aur security tokens save karne ke liye technical cookies aur localStorage use karte hain.",
      cookieText2: "2. Analytics & Performance: Koi advertising trackers use nahi hote, jisse user privacy aur page load speed dono best rehte hain.",
      dataText1: "1. Purpose: Hum contact info aur linked account numbers sirf due reminders dene, portfolio check karne aur dynamic balance updates ke liye use karte hain.",
      dataText2: "2. Data Retention: Password aur profile data securely store hota hai jab tak user delete karne ki request na kare.",
      refundText1: "1. Official Rules: Sabhi deposits directly India Post programs me jate hain, isliye premature closure ya refund physical application ke through HPO Pratapgarh me execute hoga.",
      refundText2: "2. Zero Fees: Agent services ke liye koi additional charging/commission client se nahi liya jata. 100% amount aapke account me credit hota hai.",
    },
    home: {
      hero: {
        badge: "India Post Certified Agent Services",
        title: "Secure Savings,",
        titleAccent: "Guaranteed Government Returns",
        subtitle: "Pratapgarh ke families ko bina risk wali India Post schemes ke sath secure future banane me help karna. Apne RD aur MIS accounts ko manage karein aur direct ledger details dekhein.",
        callAgent: "📞 Direct Call Agent",
        explore: "Schemes Dekhein",
        yearsService: "Years Experience",
        activePortfolios: "Active Accounts",
        govtGuarantee: "Govt Guarantee",
      },
      stats: {
        customers: "Customers Helped",
        accounts: "Accounts Saved",
        rd: "RD Portfolios",
        fd: "FD Portfolios",
      },
      agentSection: {
        badge: "Advisor ka ek message",
        title: "Dak Sewa, Jan Sewa — 20 Years Se Zyada Ka Trust",
        quote: '"Pratapgarh Head Post Office me certified savings agent hone ke nate, mera primary duty aapki hard-earned money ko safe rakhna aur grow karna hai. 20 saal se zyada time se, maine kayi families ke post office accounts manage kiye hain aur doorstep collection provide kiya hai."',
        bullet1Title: "Passbook Ledger Audited",
        bullet1Desc: "Har ek deposit HPO ke official system me direct enter hota hai.",
        bullet2Title: "Doorstep Deposit Service",
        bullet2Desc: "Aapke ghar se payment pickup aur physical receipts.",
        bullet3Title: "Govt Authorized Portals",
        bullet3Desc: "India Post guidelines ke sath clean digital integration.",
        bullet4Title: "Guaranteed Interest Rates",
        bullet4Desc: "Ministry of Finance se fixed compounding returns.",
        timings: "Mon - Sat: 10:00 AM - 4:00 PM",
      },
      trustGrid: {
        badge: "Humpe Trust Kyun Karein?",
        title: "100% Risk-Free Government Investment",
        desc: "Market risks se door, India Post ke accounts sovereign law se completely safe hain.",
      },
      servicesIndex: {
        badge: "Official India Post Schemes",
        title: "Investment Schemes Directory",
        desc: "Hamare plans dekhein aur interest yield check karein.",
        calculateRoi: "Calculate ROI →",
      },
      reviews: {
        badge: "Customer Voices",
        title: "Client Testimonials & Feedback",
        desc: "Pratapgarh ke customers ke real experiences aur reviews.",
        loading: "Reviews load ho rahe hain...",
        writeReview: "Apna Review Likhein",
        writeReviewSub: "Manoj Mishra ke sath apne investment experience ko share karein.",
        yourRating: "Rating",
        yourReview: "Message",
        placeholder: "Apna feedback message likhein...",
        submitBtn: "Submit Review",
        submittingBtn: "Sending...",
        loginToReview: "Review submit karne ke liye Customer Login compulsory hai.",
        signInBtn: "🔑 Sign In via Portal",
      },
      portal: {
        title: "Check Account Status",
        desc: "Details enter karke live savings balance check karein.",
        phoneLabel: "Phone Number / Account",
        phonePlaceholder: "Registered Mobile No. or HPO Account No.",
        passwordLabel: "Password / PIN",
        passwordSub: "PIN: Account ke last 4 digits",
        passwordPlaceholder: "Password ya 4-digit PIN enter karein",
        loginSubmitBtn: "Show Account Details",
        loggingInBtn: "Check ho raha hai...",
        sslNote: "🔒 Secure SSL Connection",
        activeCustomer: "Active Customer",
        activeScheme: "Active Scheme",
        monthlyInstallment: "Monthly Deposit",
        totalLedger: "Total Saved Amount",
        nextDue: "Next Due Date",
        dashboardBtn: "Go to Live Dashboard",
        signOutBtn: "Sign Out",
      },
      calculator: {
        schemeLabel: "Select Savings Scheme",
        installmentLabel: "Monthly Deposit",
        depositLabel: "Lump Sum Deposit",
        durationLabel: "Time Duration",
        interestRate: "Interest Rate",
        maturityValue: "Maturity Amount",
        monthlyIncome: "Monthly Payout",
        interestEarned: "Interest Earned",
        whatsappBtn: "💬 WhatsApp pe scheme start karein",
      },
    },
    login: {
      title: "Login Karein",
      subtitle: "Manoj Kumar Mishra dwara managed apne India Post savings account ko track karne ke liye login karein.",
      phoneLabelDirect: "Account Number",
      phoneLabelProfile: "Registered Mobile Number",
      passwordLabelDirect: "4-Digit PIN",
      passwordLabelProfile: "Profile Password",
      passwordSubDirect: "PIN aapke account number ke last 4 digits hain.",
      passwordSubProfile: "Minimum 6 characters.",
      submitBtn: "Account Access Karein",
      submittingBtn: "Logging in...",
      noAccount: "Online profile nahi hai?",
      registerLink: "Naya Profile Register Karein",
      directTab: "Direct Account View",
      profileTab: "Profile Login",
      directDesc: "Sirf 1 Account Number aur uske last 4 digits ka PIN daal kar fast dekhein.",
      profileDesc: "Registered mobile number aur password enter karke log in karein.",
      pinPlaceholder: "Account number ke last 4 digits",
      passwordPlaceholderProfile: "Enter custom profile password",
      phonePlaceholderDirect: "Enter 10-digit Account Number",
      phonePlaceholderProfile: "Enter 10-digit mobile number",
    },
    register: {
      title: "Create Online Profile",
      subtitle: "Manoj Mishra ke savings records ke accounts ko securely online identity se link karein.",
      nameLabel: "Full Name",
      emailLabel: "Email Address",
      phoneLabel: "Registered Mobile Number",
      passwordLabel: "Password Banayein",
      accountNoLabel: "HPO Account Number(s)",
      accountNoSub: "Accounts database records me hone chahiye. Links badhane ke liye '+' click karein.",
      submitBtn: "Register & Link Accounts",
      submittingBtn: "Registering...",
      alreadyRegistered: "Pehle se registered hain?",
      loginLink: "Back to Login",
    },
    dashboard: {
      welcome: "Namaste, {name}",
      subtitle: "Head Post Office Pratapgarh ke certified agent Mr. Manoj Kumar Mishra dwara securely managed portfolio.",
      totalAccounts: "Total Linked Accounts",
      activeAccounts: "Active Accounts",
      unifiedSavings: "Total Saved Amount",
      unifiedInstallment: "Monthly Savings Amount",
      accountDetails: "Account Details",
      unlinkBtn: "Unlink",
      addAccountBtn: "Link Another Account",
      remainingTarget: "Remaining Amount",
      monthsLeft: "{months} mahine baaki",
      monthsPaid: "{months} mahine paid",
      maturityCompletion: "Savings Milestone",
      progressText: "Aapne savings target ka {percent}% complete kar liya hai.",
      overdueText: "⚠️ Deposit overdue hai. Please agent Manoj Mishra se contact karein.",
      dueInDays: "📅 Agla deposit {days} din me due hai.",
      metadataTitle: "Account Information",
      accountNo: "Account Number",
      scheme: "Investment Scheme",
      monthlyContrib: "Monthly Deposit",
      nextDue: "Next Due Date",
      estMaturity: "Maturity Date",
      status: "Account Status",
      submitFeedback: "Submit Feedback",
      feedbackDesc: "Aapke opinions se hum service ko aur behtar banate hain.",
      yourRating: "Rating",
      yourMessage: "Message",
      messagePlaceholder: "Apna suggestions ya appreciation message likhein...",
      charsLeft: "{chars}/200 characters",
      submitReviewBtn: "Feedback Bhejein",
      submittingReviewBtn: "Sending...",
      feedbackSuccess: "Aapke feedback ke liye dhanyawad!",
      callAgent: "📞 Call Agent",
      whatsapp: "💬 WhatsApp",
      logout: "Log out",
      noAccounts: "Koi link account nahi mila. Apna ledger dekhne ke liye account link karein.",
      linkModalTitle: "Link Savings Account",
      linkModalSub: "Account number aur passbook me likha exact name enter karein.",
      holderNameLabel: "Account Holder Name",
      holderNamePlaceholder: "Exact Name as in Passbook",
      cancel: "Cancel",
      linkConfirm: "Link Portfolio",
      linking: "Linking...",
    },
  },
};

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    // 1. Clear session tokens on page reload / load
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("adminToken");

    // Redirect to home if reloaded on a secured route
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      if (path.startsWith("/dashboard") || path.startsWith("/admin")) {
        window.location.href = "/";
      }
    }

    const searchParams = new URLSearchParams(window.location.search);
    const urlLang = searchParams.get("lang");
    if (urlLang && ["en", "hi", "lh"].includes(urlLang)) {
      setLocaleState(urlLang as Locale);
      localStorage.setItem("locale", urlLang);
      return;
    }

    const stored = localStorage.getItem("locale");
    if (stored && ["en", "hi", "lh"].includes(stored)) {
      setLocaleState(stored as Locale);
    }
  }, []);

  useEffect(() => {
    let logoutTimer: NodeJS.Timeout;

    const resetTimer = () => {
      if (logoutTimer) clearTimeout(logoutTimer);

      // Inactivity timeout of 5 minutes applies ONLY to customer (token exists but no adminToken)
      const hasCustomerSession = localStorage.getItem("token") && !localStorage.getItem("adminToken");
      if (hasCustomerSession) {
        logoutTimer = setTimeout(() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          alert("Session timed out due to inactivity. / निष्क्रियता के कारण आपका सत्र समाप्त हो गया है।");
          window.location.href = "/login/";
        }, 5 * 60 * 1000);
      }
    };

    // User activity listeners
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
    events.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    // Initialize timer on load
    resetTimer();

    return () => {
      if (logoutTimer) clearTimeout(logoutTimer);
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("locale", newLocale);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", newLocale);
      window.history.pushState({}, "", url.toString());
    }
  };

  const t = (key: string, replacements?: Record<string, string | number>) => {
    const keys = key.split(".");
    let translation: any = translations[locale];

    for (const k of keys) {
      if (translation && typeof translation === "object") {
        translation = translation[k];
      } else {
        translation = undefined;
        break;
      }
    }

    if (translation === undefined) {
      translation = translations["en"];
      for (const k of keys) {
        if (translation && typeof translation === "object") {
          translation = translation[k];
        } else {
          translation = undefined;
          break;
        }
      }
    }

    if (typeof translation !== "string") {
      return key;
    }

    let output = translation;
    if (settings.agentName) {
      output = output
        .replace(/Manoj Kumar Mishra/gi, settings.agentName)
        .replace(/Manoj Mishra/gi, settings.agentName)
        .replace(/मनोज कुमार मिश्रा/g, settings.agentName)
        .replace(/मनोज मिश्रा/g, settings.agentName);
    }
    if (settings.officeAddress) {
      output = output
        .replace(/Head Post Office,\s*Pratapgarh/gi, settings.officeAddress)
        .replace(/Head Post Office Pratapgarh/gi, settings.officeAddress)
        .replace(/HPO Pratapgarh/gi, settings.officeAddress)
        .replace(/Pratapgarh Head Post Office/gi, settings.officeAddress)
        .replace(/मुख्य डाकघर प्रतापगढ़/g, settings.officeAddress)
        .replace(/Pratapgarh/gi, settings.officeAddress);
    }
    if (replacements) {
      Object.entries(replacements).forEach(([k, v]) => {
        output = output.replace(`{${k}}`, String(v));
      });
    }

    return output;
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return context;
}
