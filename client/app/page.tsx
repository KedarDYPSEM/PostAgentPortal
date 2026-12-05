"use client";

import { useState, useEffect } from "react";
import { apiUrl } from "@/lib/api";
import { openExternalUrl } from "@/lib/capacitor";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { useSettings, formatTelHref, formatWhatsAppUrl } from "@/lib/settings";
import { motion, AnimatePresence } from "framer-motion";

type CustomerAccount = {
  name: string;
  phone: string; // Account number
  scheme: string;
  monthlyAmount: number;
  paidMonths: number;
  durationMonths: number;
  totalAmount: number;
  dueDate?: string | null;
  maturityDate?: string | null;
  status: string;
};

type Review = {
  _id: string;
  rating?: number;
  message?: string;
  user?: {
    name?: string;
    phone?: string;
  };
};

const services = [
  {
    titleKey: "Recurring Deposit (RD)",
    descEn: "Save a fixed amount every month for 5 years. It is 100% safe and backed by the Government of India.",
    descHi: "5 वर्षों में अनुशासित विकास के लिए संप्रभु सरकार समर्थित मासिक बचत योजना। त्रैमासिक चक्रवृद्धि ब्याज कमाएं।",
    descLh: "Save a fixed amount every month for 5 years. It is 100% safe and backed by the Government of India.",
    icon: "🔁",
    rate: "6.7% Per Annum",
    code: "RD" as const,
  },
  {
    titleKey: "Monthly Income Scheme (MIS)",
    descEn: "Deposit a lump-sum amount once and get a guaranteed monthly income for 5 years. Great for families and seniors.",
    descHi: "वरिष्ठ नागरिकों और परिवारों के लिए आदर्श एकमुश्त निवेश योजना, जो 5 वर्षों के लिए स्थिर, गारंटीकृत मासिक आय भुगतान प्रदान करती है।",
    descLh: "Deposit a lump-sum amount once and get a guaranteed monthly income for 5 years. Great for families and seniors.",
    icon: "💰",
    rate: "7.4% Paid Monthly",
    code: "MIS" as const,
  },
  {
    titleKey: "Fixed Time Deposit (TD)",
    descEn: "Deposit your money for 1 to 5 years and earn high guaranteed interest returns from the government.",
    descHi: "1 से 5 वर्ष तक की लचीली जमा अवधि। त्रैमासिक चक्रवृद्धि उच्च-उपज गारंटीकृत ब्याज अर्जित करें।",
    descLh: "Deposit your money for 1 to 5 years and earn high guaranteed interest returns from the government.",
    icon: "🔒",
    rate: "Up to 7.5% Per Annum",
    code: "FD" as const,
  },
];

const highlights = [
  {
    titleEn: "Direct HPO Deposits",
    titleHi: "प्रत्यक्ष एचपीओ जमा",
    titleLh: "Direct HPO Deposits",
    descEn: "We deposit all payments directly at the Head Post Office Pratapgarh and update your passbook immediately.",
    descHi: "सभी भौतिक जमा लेनदेन तत्काल पासबुक प्रविष्टि के साथ सीधे मुख्य डाकघर प्रतापगढ़ में निष्पादित किए जाते हैं।",
    descLh: "Sabhi physical deposit transactions Head Post Office Pratapgarh me instant passbook entry ke sath execute hote hain.",
  },
  {
    titleEn: "Doorstep Passbook Updates",
    titleHi: "घर पर पासबुक अपडेट",
    titleLh: "Doorstep Passbook Updates",
    descEn: "We collect your passbook, make the deposit, and return it safely to your doorstep.",
    descHi: "सुविधाजनक पासबुक संग्रह, जमा प्रक्रिया, और आपके दरवाजे पर त्वरित ड्रॉप-ऑफ की सुविधा।",
    descLh: "Ghar se passbook collection, deposit processing aur speed drop-off facilities.",
  },
  {
    titleEn: "100% Safe Savings",
    titleHi: "100% संप्रभु सुरक्षा",
    titleLh: "100% Sovereign Safety",
    descEn: "Your savings are deposited directly with India Post. The Government of India guarantees that your money is 100% safe.",
    descHi: "आपका बचाया गया प्रत्येक रुपया सीधे भारतीय डाक द्वारा रखा जाता है, जिस पर भारत सरकार की पूर्ण संप्रभु गारंटी होती है।",
    descLh: "Aapka ek ek rupee India Post ke paas secure hai, jisme Govt of India ki sovereign guarantee hai.",
  },
];

function StatCard({ label, value, icon, bgTint }: { label: string; value: string; icon: string; bgTint: string }) {
  return (
    <div className="rounded-3xl border border-sky-100/70 bg-white/95 p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="text-xl md:text-2xl font-black text-slate-850 tracking-tight">{value}</p>
      </div>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl shadow-sm ${bgTint}`}>
        {icon}
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { settings } = useSettings();

  // Hydration state
  const [mounted, setMounted] = useState(false);

  // Authentication & User profile states
  const [token, setToken] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [linkedAccounts, setLinkedAccounts] = useState<CustomerAccount[]>([]);

  // Reviews states
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReviewMessage, setNewReviewMessage] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);

  // Portal login states
  const [selectedHeroTab, setSelectedHeroTab] = useState<"portal" | "calc">("portal");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginMode, setLoginMode] = useState<"direct" | "profile">("direct");

  // Calculator states
  const [calcScheme, setCalcScheme] = useState<"RD" | "MIS" | "FD">("RD");
  const [calcPrincipal, setCalcPrincipal] = useState(5000);
  const [calcDuration, setCalcDuration] = useState(5); // FD: 1, 2, 3, or 5 years

  // Fetch full details of logged-in user
  const fetchUserProfile = async (authToken: string) => {
    try {
      const res = await fetch(apiUrl("/api/auth/me"), {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setUserProfile(data.user);
          setLinkedAccounts(data.linkedAccounts || []);
        }
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
    }
  };

  // Initialize client states on mount
  useEffect(() => {
    // Fetch initial reviews
    fetch(apiUrl("/api/feedback"))
      .then((res) => res.json())
      .then((data) => {
        setReviews(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error("Error fetching reviews:", err));

    // Async timeout wraps to satisfy linter rule
    const timer = setTimeout(() => {
      setMounted(true);
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      if (storedToken && storedUser) {
        setToken(storedToken);
        try {
          const parsed = JSON.parse(storedUser);
          setUserProfile(parsed);
          fetchUserProfile(storedToken);
        } catch (e) {
          console.error("Session parse error:", e);
        }
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Initialize login mode from URL query parameters
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode");
      if (mode === "direct" || mode === "profile") {
        setLoginMode(mode);
      }
    }
  }, []);

  // Auto slide reviews every 6 seconds
  useEffect(() => {
    if (reviews.length === 0) return;
    const interval = setInterval(() => {
      setCurrentReviewIndex((prev) => (prev + 1) % reviews.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [reviews.length]);

  // Adjust calculator limits when changing schemes
  const handleSchemeChange = (scheme: "RD" | "MIS" | "FD") => {
    setCalcScheme(scheme);
    setCalcPrincipal((prev) => {
      if (scheme === "RD") return Math.min(Math.max(prev, 500), 50000);
      if (scheme === "MIS") return Math.min(Math.max(prev, 10000), 900000);
      return Math.min(Math.max(prev, 10000), 1500000);
    });
  };

  // Quick Login
  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginErrors({});

    const tempErrors: Record<string, string> = {};
    if (!phone.trim()) {
      tempErrors.phone = loginMode === "direct"
        ? (locale === "hi" ? "खाता संख्या आवश्यक है।" : "Account number is required.")
        : (locale === "hi" ? "पंजीकृत मोबाइल नंबर आवश्यक है।" : "Registered mobile number is required.");
    }
    if (!password.trim()) {
      tempErrors.password = loginMode === "direct"
        ? (locale === "hi" ? "4-अंकों का पिन आवश्यक है।" : "4-Digit PIN is required.")
        : (locale === "hi" ? "प्रोफ़ाइल पासवर्ड आवश्यक है।" : "Profile password is required.");
    } else if (loginMode === "direct" && password.trim().length !== 4) {
      tempErrors.password = locale === "hi" ? "पिन बिल्कुल 4 अंकों का होना चाहिए।" : "PIN must be exactly 4 digits.";
    } else if (loginMode === "profile" && password.trim().length < 6) {
      tempErrors.password = locale === "hi" ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।" : "Password must be at least 6 characters.";
    }

    if (Object.keys(tempErrors).length > 0) {
      setLoginErrors(tempErrors);
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch(apiUrl("/api/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), password: password.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setToken(data.token);
        setUserProfile(data.user);
        await fetchUserProfile(data.token);
        setPhone("");
        setPassword("");
      } else {
        setLoginError(data.message || (locale === "hi" ? "अमान्य विवरण। कृपया पुन: प्रयास करें।" : "Invalid credentials. Please try again."));
      }
    } catch {
      setLoginError(locale === "hi" ? "सर्वर से कनेक्ट करने में असमर्थ। कृपया इंटरनेट जांचें।" : "Connection issue. Please verify server state.");
    } finally {
      setLoginLoading(false);
    }
  };

  // Sign Out
  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUserProfile(null);
    setLinkedAccounts([]);
  };

  // Yield Math Calculations
  const getCalculation = () => {
    if (calcScheme === "RD") {
      const rate = 0.067;
      let maturityVal = 0;
      for (let i = 0; i < 60; i++) {
        const months = 60 - i;
        const quarters = months / 3;
        maturityVal += calcPrincipal * Math.pow(1 + rate / 4, quarters);
      }
      return {
        rate: 6.7,
        label: t("home.calculator.installmentLabel"),
        invested: calcPrincipal * 60,
        interest: Math.round(maturityVal - calcPrincipal * 60),
        result: Math.round(maturityVal),
        payoutLabel: t("home.calculator.durationLabel"),
        payoutVal: "5 " + (locale === "hi" ? "वर्ष" : "Years"),
      };
    } else if (calcScheme === "MIS") {
      const rate = 0.074;
      const monthlyInterest = (calcPrincipal * rate) / 12;
      return {
        rate: 7.4,
        label: t("home.calculator.depositLabel"),
        invested: calcPrincipal,
        interest: Math.round(monthlyInterest * 60),
        result: calcPrincipal,
        payoutLabel: t("home.calculator.monthlyIncome"),
        payoutVal: `₹${Math.round(monthlyInterest).toLocaleString("en-IN")}`,
      };
    } else {
      // FD/TD
      let rate = 7.5;
      if (calcDuration === 1) rate = 6.9;
      else if (calcDuration === 2) rate = 7.0;
      else if (calcDuration === 3) rate = 7.1;

      const decimalRate = rate / 100;
      const compoundTimes = 4 * calcDuration;
      const maturityVal = calcPrincipal * Math.pow(1 + decimalRate / 4, compoundTimes);
      return {
        rate: rate,
        label: t("home.calculator.depositLabel"),
        invested: calcPrincipal,
        interest: Math.round(maturityVal - calcPrincipal),
        result: Math.round(maturityVal),
        payoutLabel: t("home.calculator.durationLabel"),
        payoutVal: `${calcDuration} ${locale === "hi" ? "वर्ष" : calcDuration === 1 ? "Year" : "Years"}`,
      };
    }
  };

  const calc = getCalculation();

  // Pre-filled WhatsApp advisor message
  const getWhatsAppCalcLink = () => {
    const text = calcScheme === "RD"
      ? `Hello ${settings.agentName}, I am interested in opening a new Recurring Deposit (RD) scheme with a monthly saving of Rs. ${calcPrincipal.toLocaleString("en-IN")} for 5 years. Please guide me through the document setup.`
      : calcScheme === "MIS"
        ? `Hello ${settings.agentName}, I am interested in opening a new Monthly Income Scheme (MIS) with a lump-sum deposit of Rs. ${calcPrincipal.toLocaleString("en-IN")}. Please guide me on opening this scheme.`
        : `Hello ${settings.agentName}, I am interested in opening a new Fixed Time Deposit (TD) of Rs. ${calcPrincipal.toLocaleString("en-IN")} for a duration of ${calcDuration} years. Please assist me in the process.`;
    return formatWhatsAppUrl(settings.contactPhone, text);
  };

  // Submit Feedback
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewMessage.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(apiUrl("/api/feedback"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`,
        },
        body: JSON.stringify({ rating: newReviewRating, message: newReviewMessage.trim() }),
      });

      const data = await res.json();
      if (res.ok) {
        setReviewSuccess(t("home.reviews.loading") ? "Success! Feedback submitted." : "Feedback submitted successfully.");
        setNewReviewMessage("");
        setNewReviewRating(5);
        if (data.feedback) {
          const completeFeedback = {
            ...data.feedback,
            user: {
              name: userProfile?.name || "Customer",
              phone: userProfile?.phone || "",
            },
          };
          setReviews((prev) => [completeFeedback, ...prev]);
        }
        setTimeout(() => setReviewSuccess(""), 4000);
      } else {
        alert(data.message || "Failed to log review.");
      }
    } catch {
      alert("Error connecting to server feedback API.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Check Account Status Badge
  const getStatusBadge = (dueDateStr?: string | null) => {
    if (!dueDateStr) return { color: "bg-slate-100 text-slate-600 border-slate-200", text: "Verified" };
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dueDate < today) {
      return { color: "bg-rose-50 text-rose-600 border-rose-100", text: "🚨 Overdue" };
    }
    return { color: "bg-emerald-50 text-emerald-600 border-emerald-100", text: "Paid" };
  };

  // Review Carousel Handlers
  const handleNextReview = () => {
    if (reviews.length === 0) return;
    setCurrentReviewIndex((prev) => (prev + 1) % reviews.length);
  };

  const handlePrevReview = () => {
    if (reviews.length === 0) return;
    setCurrentReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -50) {
      handleNextReview();
    } else if (info.offset.x > 50) {
      handlePrevReview();
    }
  };

  // Accounts preview logic
  const primaryAccount = linkedAccounts.length > 0 ? linkedAccounts[0] : null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-sky-100 text-slate-800">

      {/* 🔹 HERO SECTION WITH TABBED PORTAL & CALCULATOR */}
      <section className="relative overflow-hidden border-b border-sky-200 py-12 md:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.1),transparent_35%)]" />

        <div className="relative mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid items-start gap-12 lg:grid-cols-12">

            {/* LEFT: Identity & Core Details */}
            <div className="space-y-6 lg:col-span-6 xl:col-span-7 pt-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-4 py-1.5 text-xs font-bold text-sky-700 shadow-sm">
                  <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  {t("home.hero.badge")}
                </span>

                {/* Official Badges */}
                <div className="flex gap-2">
                  <div className="relative h-7 w-20 bg-white rounded-lg border border-slate-200/60 shadow-sm flex items-center justify-center p-1">
                    <Image
                      src="/india-post.png"
                      alt="India Post Logo"
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="relative h-7 w-12 bg-white rounded-lg border border-slate-200/60 shadow-sm flex items-center justify-center p-0.5">
                    <Image
                      src="/g20.jpg"
                      alt="G20 Logo"
                      fill
                      sizes="48px"
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl lg:text-6xl leading-[1.1]">
                {t("home.hero.title")}
                <span className="block bg-gradient-to-r from-red-600 via-orange-500 to-amber-600 bg-clip-text text-transparent mt-1">
                  {t("home.hero.titleAccent")}
                </span>
              </h1>

              <p className="max-w-xl text-sm md:text-base leading-relaxed text-slate-650 font-medium">
                {t("home.hero.subtitle")}
              </p>

              {/* Quick Action Dashboard Grid */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => router.push("/login?mode=direct")}
                  className="group relative flex flex-col items-start p-4 rounded-2xl border border-amber-100/70 bg-gradient-to-br from-amber-50/70 to-orange-50/20 hover:from-amber-50 hover:to-orange-50/40 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all text-left cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white text-base shadow-sm group-hover:scale-110 transition-transform">
                    🔎
                  </div>
                  <span className="font-extrabold text-xs text-slate-850 mt-3.5">
                    {locale === "hi" ? "सीधा खाता देखें" : locale === "lh" ? "Direct Account View" : "Direct Account View"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-semibold mt-1">
                    {locale === "hi" ? "अंतिम 4 अंक पिन" : locale === "lh" ? "Last 4 digits PIN" : "Last 4 digits PIN"}
                  </span>
                </button>

                <button
                  onClick={() => router.push("/login?mode=profile")}
                  className="group relative flex flex-col items-start p-4 rounded-2xl border border-blue-100/70 bg-gradient-to-br from-blue-50/70 to-indigo-50/20 hover:from-blue-50 hover:to-indigo-50/40 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all text-left cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500 text-white text-base shadow-sm group-hover:scale-110 transition-transform">
                    👤
                  </div>
                  <span className="font-extrabold text-xs text-slate-850 mt-3.5">
                    {locale === "hi" ? "प्रोफ़ाइल लॉगिन" : locale === "lh" ? "Profile Login" : "Profile Login"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-semibold mt-1">
                    {locale === "hi" ? "सभी खाते एक साथ" : locale === "lh" ? "Multi-Account View" : "Multi-Account View"}
                  </span>
                </button>

                <button
                  onClick={() => router.push("/register")}
                  className="group relative flex flex-col items-start p-4 rounded-2xl border border-purple-100/70 bg-gradient-to-br from-purple-50/70 to-fuchsia-50/20 hover:from-purple-50 hover:to-fuchsia-50/40 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all text-left cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500 text-white text-base shadow-sm group-hover:scale-110 transition-transform">
                    📝
                  </div>
                  <span className="font-extrabold text-xs text-slate-850 mt-3.5">
                    {locale === "hi" ? "नया प्रोफ़ाइल बनाएं" : locale === "lh" ? "Register Profile" : "Register Profile"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-semibold mt-1">
                    {locale === "hi" ? "सारे खाते लिंक करें" : locale === "lh" ? "Link New Accounts" : "Link New Accounts"}
                  </span>
                </button>

                <button
                  onClick={() => openExternalUrl(formatTelHref(settings.contactPhone))}
                  className="group relative flex flex-col items-start p-4 rounded-2xl border border-emerald-100/70 bg-gradient-to-br from-emerald-50/70 to-teal-50/20 hover:from-emerald-50 hover:to-teal-50/40 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all text-left cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-white text-base shadow-sm group-hover:scale-110 transition-transform">
                    📞
                  </div>
                  <span className="font-extrabold text-xs text-slate-850 mt-3.5">
                    {locale === "hi" ? `${settings.agentName} को कॉल करें` : "Call Agent"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-semibold mt-1">
                    {locale === "hi" ? "अधिकृत भारतीय डाक एजेंट" : locale === "lh" ? "Authorized Post Agent" : "Authorized Post Agent"}
                  </span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-sky-200/50 max-w-lg grid grid-cols-3 gap-4 text-center">
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">{settings.agentYears}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{t("home.hero.yearsService")}</p>
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">1000+</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{t("home.hero.activePortfolios")}</p>
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">100%</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{t("home.hero.govtGuarantee")}</p>
                </div>
              </div>
            </div>

            {/* RIGHT: Interactive Tab Card */}
            <div className="lg:col-span-6 xl:col-span-5 relative w-full">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-sky-400/20 to-indigo-400/10 blur-2xl" />

              <div className="relative rounded-3xl border border-sky-100 bg-white shadow-xl overflow-hidden flex flex-col">

                {/* Tab Switchers */}
                <div className="flex bg-slate-50 border-b border-slate-100">
                  <button
                    onClick={() => setSelectedHeroTab("portal")}
                    className={`flex-1 py-4 text-center text-xs font-extrabold uppercase tracking-widest transition-all ${selectedHeroTab === "portal"
                      ? "bg-white text-blue-600 border-t-2 border-blue-600"
                      : "text-slate-400 hover:text-slate-600"
                      }`}
                  >
                    📂 {locale === "hi" ? "ग्राहक पोर्टल" : locale === "lh" ? "Customer Portal" : "Customer Portal"}
                  </button>
                  <button
                    onClick={() => setSelectedHeroTab("calc")}
                    className={`flex-1 py-4 text-center text-xs font-extrabold uppercase tracking-widest transition-all ${selectedHeroTab === "calc"
                      ? "bg-white text-blue-600 border-t-2 border-blue-600"
                      : "text-slate-400 hover:text-slate-600"
                      }`}
                  >
                    📊 {locale === "hi" ? "ब्याज कैलकुलेटर" : locale === "lh" ? "Yield Calculator" : "Yield Calculator"}
                  </button>
                </div>

                {/* Content Box */}
                <div className="p-6 md:p-8 flex-1 min-h-[380px] flex flex-col justify-between">

                  {/* PORTAL TAB */}
                  {selectedHeroTab === "portal" && (
                    <div className="flex flex-col h-full justify-between flex-1">
                      {!mounted ? (
                        <div className="flex items-center justify-center py-20">
                          <svg className="animate-spin h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        </div>
                      ) : token && userProfile ? (
                        /* Logged In View */
                        <div className="space-y-4">
                          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("home.portal.activeCustomer")}</p>
                              <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{userProfile.name}</h3>
                              <p className="text-xs text-slate-500 font-medium">{userProfile.phone}</p>
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-0.75 rounded-full">
                              {linkedAccounts.length} {locale === "hi" ? "खाते जुड़े हैं" : "Accounts linked"}
                            </span>
                          </div>

                          {primaryAccount ? (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                                  <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">{t("home.portal.activeScheme")}</p>
                                  <p className="text-xs font-extrabold text-slate-800 mt-0.5">{primaryAccount.scheme}</p>
                                </div>
                                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                                  <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">{t("home.portal.monthlyInstallment")}</p>
                                  <p className="text-xs font-extrabold text-slate-800 mt-0.5">₹{(primaryAccount.monthlyAmount || 0).toLocaleString("en-IN")}</p>
                                </div>
                              </div>

                              <div className="bg-gradient-to-br from-blue-50/50 to-indigo-50/50 border border-blue-100 p-3.5 rounded-xl">
                                <div className="flex justify-between items-center text-[10px] font-bold text-blue-900">
                                  <span>{t("home.portal.totalLedger")}</span>
                                  <span>{primaryAccount.paidMonths} / {primaryAccount.durationMonths || 60} {locale === "hi" ? "महीने" : "Months"}</span>
                                </div>
                                <h4 className="text-lg font-black text-blue-950 mt-0.5">
                                  ₹{(primaryAccount.totalAmount || 0).toLocaleString("en-IN")}
                                </h4>
                                <div className="w-full bg-blue-200/40 rounded-full h-1 mt-2.5 overflow-hidden">
                                  <div
                                    className="bg-blue-600 h-1 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(((primaryAccount.paidMonths || 0) / (primaryAccount.durationMonths || 60)) * 100, 100)}%` }}
                                  />
                                </div>
                              </div>

                              {primaryAccount.dueDate && (
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-100">
                                  <span>{t("home.portal.nextDue")}</span>
                                  <span className={`font-extrabold px-2 py-0.5 rounded text-[10px] border ${getStatusBadge(primaryAccount.dueDate).color}`}>
                                    {new Date(primaryAccount.dueDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl text-center text-xs text-amber-800">
                              ⚠️ {locale === "hi" ? "कोई पोस्ट ऑफिस खाता लिंक नहीं है। कृपया डैशबोर्ड पर जाकर लिंक करें।" : "No post office account is linked yet. Please go to your dashboard to link them."}
                            </div>
                          )}

                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => router.push("/dashboard")}
                              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all hover:scale-[1.01] cursor-pointer text-center"
                            >
                              {t("home.portal.dashboardBtn")}
                            </button>
                            <button
                              onClick={handleSignOut}
                              className="px-4 py-3 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                              {t("home.portal.signOutBtn")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Login Form */
                        <form onSubmit={handleQuickLogin} className="space-y-4">
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">{t("home.portal.title")}</h3>
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                              {t("home.portal.desc")}
                            </p>
                          </div>

                          {/* Login Mode Toggle buttons */}
                          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setLoginMode("direct");
                                setPhone("");
                                setPassword("");
                                setLoginError("");
                                setLoginErrors({});
                              }}
                              className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer ${loginMode === "direct"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                              {t("login.directTab")}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setLoginMode("profile");
                                setPhone("");
                                setPassword("");
                                setLoginError("");
                                setLoginErrors({});
                              }}
                              className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer ${loginMode === "profile"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                              {t("login.profileTab")}
                            </button>
                          </div>

                          {/* Mode-specific description */}
                          <p className="text-[10px] text-slate-400 font-medium leading-normal bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                            {loginMode === "direct" ? t("login.directDesc") : t("login.profileDesc")}
                          </p>

                          {loginError && (
                            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium">
                              ⚠️ {loginError}
                            </div>
                          )}

                          <div className="space-y-3">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                {loginMode === "direct" ? t("login.phoneLabelDirect") : t("login.phoneLabelProfile")}
                              </label>
                              <input
                                type="text"
                                placeholder={loginMode === "direct" ? t("login.phonePlaceholderDirect") : t("login.phonePlaceholderProfile")}
                                value={phone}
                                onChange={(e) => {
                                  setPhone(e.target.value);
                                  if (loginErrors.phone) setLoginErrors({ ...loginErrors, phone: "" });
                                }}
                                className={`w-full px-4 py-2.5 rounded-xl border ${loginErrors.phone ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500"
                                  } text-xs text-slate-800 outline-none transition-all`}
                              />
                              {loginErrors.phone && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1 flex items-center gap-1">
                                  <span>⚠️</span> {loginErrors.phone}
                                </p>
                              )}
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                  {loginMode === "direct" ? t("login.passwordLabelDirect") : t("login.passwordLabelProfile")}
                                </label>
                                <span className="text-[9px] text-slate-400 font-semibold italic">
                                  {loginMode === "direct" ? t("login.passwordSubDirect") : t("login.passwordSubProfile")}
                                </span>
                              </div>
                              <div className="relative">
                                <input
                                  type={showPassword ? "text" : "password"}
                                  placeholder={loginMode === "direct" ? t("login.pinPlaceholder") : t("login.passwordPlaceholderProfile")}
                                  value={password}
                                  onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (loginErrors.password) setLoginErrors({ ...loginErrors, password: "" });
                                  }}
                                  className={`w-full pl-4 pr-10 py-2.5 rounded-xl border ${loginErrors.password ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500"
                                    } text-xs text-slate-800 outline-none transition-all`}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                                >
                                  {showPassword ? "👁️" : "🙈"}
                                </button>
                              </div>
                              {loginErrors.password && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1 flex items-center gap-1">
                                  <span>⚠️</span> {loginErrors.password}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={loginLoading}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-widest shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            {loginLoading ? (
                              <>
                                <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                {t("home.portal.loggingInBtn")}
                              </>
                            ) : (
                              t("home.portal.loginSubmitBtn")
                            )}
                          </button>

                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 border-t border-slate-100 pt-3">
                            <span>{t("home.portal.sslNote")}</span>
                            <span
                              onClick={() => router.push("/register")}
                              className="text-blue-600 hover:underline cursor-pointer"
                            >
                              {t("login.registerLink")}
                            </span>
                          </div>
                        </form>
                      )}
                    </div>
                  )}

                  {/* CALCULATOR TAB */}
                  {selectedHeroTab === "calc" && (
                    <div className="space-y-4 flex flex-col justify-between flex-1">

                      {/* Scheme buttons */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                          {t("home.calculator.schemeLabel")}
                        </label>
                        <div className="flex gap-2">
                          {(["RD", "MIS", "FD"] as const).map((tCode) => (
                            <button
                              key={tCode}
                              type="button"
                              onClick={() => handleSchemeChange(tCode)}
                              className={`flex-1 py-2 text-xs font-extrabold rounded-lg border transition-all cursor-pointer ${calcScheme === tCode
                                ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                                : "border-slate-200 text-slate-600 bg-white hover:bg-slate-50"
                                }`}
                            >
                              {tCode === "RD" ? "RD (Monthly)" : tCode === "MIS" ? "MIS" : "FD / TD"}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Principal Input Slider */}
                      <div>
                        <div className="flex justify-between items-center text-xs font-bold text-slate-650 mb-1.5">
                          <span>{calcScheme === "RD" ? t("home.calculator.installmentLabel") : t("home.calculator.depositLabel")}</span>
                          <span className="text-blue-600 text-sm font-extrabold">₹{calcPrincipal.toLocaleString("en-IN")}</span>
                        </div>
                        <input
                          type="range"
                          min={calcScheme === "RD" ? 500 : 10000}
                          max={calcScheme === "RD" ? 50000 : calcScheme === "MIS" ? 900000 : 1500000}
                          step={calcScheme === "RD" ? 500 : 5000}
                          value={calcPrincipal}
                          onChange={(e) => setCalcPrincipal(Number(e.target.value))}
                          className="w-full accent-blue-600"
                        />
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 mt-1">
                          <span>₹{calcScheme === "RD" ? "500" : "10,000"}</span>
                          <span>₹{calcScheme === "RD" ? "50,000" : calcScheme === "MIS" ? "9 Lakhs" : "15 Lakhs"}</span>
                        </div>
                      </div>

                      {/* FD Duration select */}
                      {calcScheme === "FD" && (
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                            {t("home.calculator.durationLabel")}
                          </label>
                          <div className="flex gap-1.5">
                            {([1, 2, 3, 5] as const).map((y) => (
                              <button
                                key={y}
                                type="button"
                                onClick={() => setCalcDuration(y)}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${calcDuration === y
                                  ? "bg-blue-50 border-blue-300 text-blue-700"
                                  : "border-slate-200 text-slate-550 bg-white"
                                  }`}
                              >
                                {y} {y === 1 ? (locale === "hi" ? "वर्ष" : "Yr") : (locale === "hi" ? "वर्ष" : "Yrs")}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Calculations Details Panel */}
                      <div className="bg-gradient-to-br from-slate-50 to-blue-50/20 border border-blue-100/70 rounded-2xl p-4.5 grid grid-cols-2 gap-4 text-xs shadow-inner">
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{calc.payoutLabel}</p>
                          <p className="text-sm font-black text-slate-850 mt-0.5">{calc.payoutVal}</p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t("home.calculator.interestRate")}</p>
                          <p className="text-sm font-black text-emerald-650 mt-0.5 flex items-center gap-1">
                            <span>📈</span> {calc.rate}% P.A.
                          </p>
                        </div>
                        <div className="col-span-2 border-t border-slate-200/60 pt-3 flex justify-between items-center">
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{calc.label}</p>
                            <p className="text-xs font-extrabold text-slate-600 mt-0.5">₹{calc.invested.toLocaleString("en-IN")}</p>
                          </div>
                          <div className="text-right space-y-0.5">
                            <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest">{t("home.calculator.maturityValue")}</p>
                            <p className="text-sm font-black text-blue-700 bg-blue-50/50 px-2 py-0.5 rounded-lg border border-blue-100/50 inline-block mt-0.5">
                              ₹{calc.result.toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                      </div>

                      <a
                        href={getWhatsAppCalcLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-widest shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 hover:scale-[1.01]"
                      >
                        <span>💬</span> {t("home.calculator.whatsappBtn")}
                      </a>
                    </div>
                  )}

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 🔹 STATS SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label={t("home.stats.customers")} value="1,000+" icon="👥" bgTint="bg-blue-50 text-blue-600 border border-blue-100" />
          <StatCard label={t("home.stats.accounts")} value="1,500+" icon="📂" bgTint="bg-amber-50 text-amber-600 border border-amber-100" />
          <StatCard label={t("home.stats.rd")} value="500+" icon="🔁" bgTint="bg-emerald-50 text-emerald-600 border border-emerald-100" />
          <StatCard label={t("home.stats.fd")} value="300+" icon="🔒" bgTint="bg-purple-50 text-purple-600 border border-purple-100" />
        </div>
      </section>

      {/* 🔹 SECTION 2: ADVISOR DETAILS */}
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="grid gap-10 md:grid-cols-12 items-center bg-white border border-sky-100 p-6 md:p-10 rounded-[2.5rem] shadow-sm">

          {/* Profile Details */}
          <div className="md:col-span-4 flex flex-col items-center text-center">
            <div className="relative h-44 w-44 md:h-52 md:w-52 rounded-full overflow-hidden border-4 border-white shadow-xl ring-4 ring-sky-100/50 hover:scale-105 transition duration-300 bg-slate-100">
              <img
                src={settings.agentPhoto || "/father.jpg"}
                alt={settings.agentName}
                className="h-full w-full object-cover"
              />
            </div>

            <h3 className="text-xl font-extrabold text-slate-900 mt-5 flex items-center justify-center gap-1">
              {settings.agentName}
              <span className="text-xs" title="Government Certified Verified Agent">🛡️</span>
            </h3>
            <p className="text-xs font-bold text-red-600 uppercase tracking-wider mt-1">{settings.agentRoleLabel}</p>

            <div className="mt-4 py-2 px-4 rounded-full bg-slate-50 border border-slate-100 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
              Agent ID: {settings.agentId}
            </div>

            <div className="mt-4 flex gap-2 w-full justify-center">
              <a
                href={formatTelHref(settings.contactPhone)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-105"
              >
                📞 Call
              </a>
              <a
                href={formatWhatsAppUrl(settings.contactPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-105"
              >
                💬 WhatsApp
              </a>
            </div>
          </div>

          {/* Description & Core features list */}
          <div className="md:col-span-8 space-y-6">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                {t("home.agentSection.badge")}
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-3 tracking-tight md:text-3xl">
                {settings.agentExperienceTitle}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 italic">
              {settings.agentQuote}
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold shrink-0">✓</span>
                <div>
                  <h4 className="font-bold text-slate-800">{t("home.agentSection.bullet1Title")}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{t("home.agentSection.bullet1Desc")}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold shrink-0">✓</span>
                <div>
                  <h4 className="font-bold text-slate-800">{t("home.agentSection.bullet2Title")}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{t("home.agentSection.bullet2Desc")}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold shrink-0">✓</span>
                <div>
                  <h4 className="font-bold text-slate-800">{t("home.agentSection.bullet3Title")}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{t("home.agentSection.bullet3Desc")}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold shrink-0">✓</span>
                <div>
                  <h4 className="font-bold text-slate-800">{t("home.agentSection.bullet4Title")}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{t("home.agentSection.bullet4Desc")}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t border-slate-100 text-slate-500">
              <div className="flex items-center gap-2">
                <span className="text-base">📍</span>
                <span className="text-xs font-semibold">{settings.officeAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base">⏰</span>
                <span className="text-xs font-semibold">{settings.officeTimings}</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 🔹 SECTION 3: TRUST HIGHLIGHTS */}
      <section className="bg-gradient-to-b from-sky-50/50 to-white py-16 border-y border-sky-100">
        <div className="mx-auto max-w-7xl px-4 md:px-6 text-center">
          <div className="max-w-2xl mx-auto mb-12">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              {t("home.trustGrid.badge")}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-3 tracking-tight md:text-3xl">
              {t("home.trustGrid.title")}
            </h2>
            <p className="text-xs text-slate-500 mt-2">
              {t("home.trustGrid.desc")}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {highlights.map((h, i) => (
              <div key={i} className="bg-white border border-sky-100 p-6 rounded-3xl shadow-sm text-center space-y-3 hover:shadow-md transition-all hover:scale-[1.02]">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                  {i === 0 ? "🏛️" : i === 1 ? "🏠" : "🛡️"}
                </div>
                <h3 className="font-bold text-slate-800 text-sm tracking-tight">
                  {locale === "hi" ? h.titleHi : locale === "lh" ? h.titleLh : h.titleEn}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {locale === "hi" ? h.descHi : locale === "lh" ? h.descLh : h.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 🔹 SECTION 4: INVESTMENT DIRECTORY */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              {t("home.servicesIndex.badge")}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-3 tracking-tight md:text-3xl">
              {t("home.servicesIndex.title")}
            </h2>
            <p className="text-xs text-slate-500 mt-2">
              {t("home.servicesIndex.desc")}
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((s, idx) => (
            <div
              key={idx}
              className="group rounded-3xl border border-sky-100 bg-white p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-2xl group-hover:scale-105 transition-all">
                  {s.icon}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">{s.titleKey}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {locale === "hi" ? s.descHi : s.descEn}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                  {s.rate}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleSchemeChange(s.code);
                    setSelectedHeroTab("calc");
                    document.body.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-750 transition cursor-pointer"
                >
                  {t("home.servicesIndex.calculateRoi")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 🔹 SECTION 5: SWIPEABLE REVIEWS CAROUSEL */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 border-t border-sky-200/50">
        <div className="grid gap-10 lg:grid-cols-12 items-center">

          {/* Reviews Slider panel */}
          <div className="lg:col-span-7 space-y-6 overflow-hidden">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                {t("home.reviews.badge")}
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-3 tracking-tight md:text-3xl">
                {t("home.reviews.title")}
              </h2>
              <p className="text-xs text-slate-500 mt-2">
                {t("home.reviews.desc")}
              </p>
            </div>

            {/* Testimonials Carousel Wrapper */}
            <div className="relative bg-white border border-sky-100 p-8 rounded-3xl shadow-sm min-h-[220px] flex flex-col justify-between">

              {/* Manual Nav arrows */}
              <button
                onClick={handlePrevReview}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full border border-slate-100 bg-slate-50 hover:bg-slate-100 transition text-slate-500 font-bold cursor-pointer select-none z-10"
                aria-label="Previous Review"
              >
                ‹
              </button>
              <button
                onClick={handleNextReview}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full border border-slate-100 bg-slate-50 hover:bg-slate-100 transition text-slate-500 font-bold cursor-pointer select-none z-10"
                aria-label="Next Review"
              >
                ›
              </button>

              <div className="px-6 relative overflow-hidden flex-1 flex flex-col justify-between">
                {reviews.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-10">{t("home.reviews.loading")}</p>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={reviews[currentReviewIndex]?._id || currentReviewIndex}
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{ duration: 0.3 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={handleDragEnd}
                      className="space-y-4 cursor-grab active:cursor-grabbing"
                    >
                      <div className="text-amber-500 text-sm">
                        {"★".repeat(reviews[currentReviewIndex]?.rating || 5)}
                        <span className="text-slate-200">{"★".repeat(5 - (reviews[currentReviewIndex]?.rating || 5))}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-650 italic font-medium">
                        &quot;{reviews[currentReviewIndex]?.message}&quot;
                      </p>
                      <p className="text-[10px] font-extrabold text-slate-900 uppercase tracking-widest">
                        — {reviews[currentReviewIndex]?.user?.name || "Customer"}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              {/* Page Indicators */}
              {reviews.length > 0 && (
                <div className="flex justify-center gap-1.5 mt-5">
                  {reviews.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentReviewIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ${idx === currentReviewIndex ? "w-5 bg-amber-500" : "w-2 bg-slate-200"
                        }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* Review Submission Widget */}
          <div className="lg:col-span-5 relative">
            <div className="absolute -inset-2 rounded-3xl bg-slate-100/55 blur-lg" />
            <div className="relative bg-white border border-sky-100 p-6 rounded-3xl shadow-sm space-y-4">

              <div>
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">{t("home.reviews.writeReview")}</h3>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  {t("home.reviews.writeReviewSub")}
                </p>
              </div>

              {reviewSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-600 font-medium">
                  🎉 {reviewSuccess}
                </div>
              )}

              {token ? (
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t("home.reviews.yourRating")}
                    </label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="text-lg transition-all hover:scale-110 cursor-pointer"
                        >
                          {star <= newReviewRating ? "⭐" : "☆"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t("home.reviews.yourReview")}
                    </label>
                    <textarea
                      rows={3}
                      placeholder={t("home.reviews.placeholder")}
                      value={newReviewMessage}
                      onChange={(e) => setNewReviewMessage(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 bg-slate-50/50 text-xs rounded-xl focus:bg-white focus:border-blue-500 outline-none transition-all resize-none text-slate-800 placeholder-slate-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview || !newReviewMessage.trim()}
                    className="w-full py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-extrabold uppercase tracking-widest rounded-xl transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview ? t("home.reviews.submittingBtn") : t("home.reviews.submitBtn")}
                  </button>
                </form>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    {t("home.reviews.loginToReview")}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHeroTab("portal");
                      document.body.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer uppercase tracking-wider shadow-sm"
                  >
                    {t("home.reviews.signInBtn")}
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      </section>

      {/* 🔹 SECTION 6: CONTACT INFORMATION */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 border-t border-sky-200/50">
        <div className="grid gap-10 lg:grid-cols-2">

          <div className="rounded-[2.5rem] border border-sky-100 bg-white p-6 md:p-10 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
                {locale === "hi" ? "संपर्क करें" : "Get in Touch"}
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight md:text-3xl">
                {locale === "hi" ? "मुख्य डाकघर आएं" : "Visit HPO Head Office"}
              </h2>

              <div className="space-y-3.5 text-xs leading-relaxed text-slate-600 font-medium">
                <p className="flex items-start gap-2">
                  <span className="text-slate-400">📍</span>
                  <span>{settings.officeAddress}</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-slate-400">📞</span>
                  <span className="font-bold text-slate-800">{settings.contactPhone}</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-slate-400">⏰</span>
                  <span>{settings.officeTimings}</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-slate-400">💡</span>
                  <span>{locale === "hi" ? "ऑनलाइन पंजीकरण के लिए अपनी भौतिक पासबुक प्रति या आधार कार्ड साथ लाएं।" : "Bring your registered passbook copy or Aadhaar verification for on-site portal registrations."}</span>
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={formatTelHref(settings.contactPhone)}
                className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition hover:scale-[1.01] text-center"
              >
                📞 {locale === "hi" ? "सीधे कॉल करें" : "Direct Phone Call"}
              </a>
              <a
                href={formatWhatsAppUrl(settings.contactPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 border border-emerald-500 text-emerald-600 bg-white hover:bg-emerald-50 rounded-xl text-xs font-bold transition hover:scale-[1.01] text-center"
              >
                💬 {locale === "hi" ? "व्हाट्सएप चैट" : "Open WhatsApp Chat"}
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-[2.5rem] border border-sky-100 bg-white shadow-sm h-[320px] md:h-full min-h-[300px]">
            <iframe
              src={`https://www.google.com/maps?q=${encodeURIComponent(settings.officeAddress)}&output=embed`}
              className="h-full w-full border-0"
              loading="lazy"
              title={`${settings.officeAddress} Map`}
            />
          </div>

        </div>
      </section>

    </main>
  );
}
