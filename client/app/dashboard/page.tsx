"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { apiUrl } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { useSettings, computeDynamicFine, formatTelHref, formatWhatsAppUrl, getMaturityAlertInfo } from "@/lib/settings";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

type CollectionHistoryItem = {
    _id: string;
    collectionCycle: string;
    monthsPaid: number;
    amountReceived: number;
    fineCollected?: number;
    fineWaived?: boolean;
    paymentMode?: string;
    upiAccount?: string;
    collectedBy?: string;
    customerSettled?: boolean;
    monthsList: string[];
    collectedAt: string;
};

type CustomerAccount = {
    name: string;
    phone: string; // Account number
    status: string;
    scheme: string;
    monthlyAmount: number;
    paidMonths: number;
    durationMonths: number;
    totalAmount: number;
    dueDate?: string | null;
    maturityDate?: string | null;
    collections?: CollectionHistoryItem[];
};

const localizedStatus: Record<string, any> = {
    en: {
        completed: "Congratulations! Your savings plan is fully completed and matured.",
        overdue: (months: number, fine: number) => `⚠️ Payment is overdue by ${months} month(s). A late fine of ₹${fine} has been added. Please clear it immediately.`,
        dueSoon: (days: number, agentName?: string) => `📅 Your next deposit is due soon. Please keep cash ready for ${agentName || "agent"} collection in ${days} days.`,
        onTrack: "All installments are up-to-date. Your government-backed savings are secure.",
        guideTitle: "Passbook Status Guide (Color Psychology)",
        guideDesc: "We use color psychology to help you instantly understand your account status at a single glance:",
        maturedLabel: "Matured (Fully Saved)",
        onTrackLabel: "On Track (Safe)",
        dueSoonLabel: "Due Soon (Approaching)",
        overdueLabel: "Overdue (Late Payment Fine Applied)",
        fineDetails: "Late Payment Fine Details",
        denomination: "Monthly Installment",
        fineRate: "Fine Rate (1% per month)",
        totalOverdue: "Total Outstanding Amount",
        outstandingAlert: "A late penalty has been applied because the payment cycle was missed."
    },
    hi: {
        completed: "बधाई हो! आपकी बचत योजना पूरी तरह से पूर्ण और परिपक्व हो चुकी है।",
        overdue: (months: number, fine: number) => `⚠️ भुगतान ${months} महीने से बकाया है। विलंब शुल्क (₹${fine}) जोड़ा गया है। कृपया इसे तुरंत भुगतान करें।`,
        dueSoon: (days: number, agentName?: string) => `📅 आपकी अगली किस्त जल्द ही देय है। कृपया ${days} दिनों में एजेंट ${agentName || ""} के लिए नकद तैयार रखें।`,
        onTrack: "सभी किस्तें समय पर जमा हैं। आपका सरकारी बचत निवेश सुरक्षित है।",
        guideTitle: "पासबुक स्थिति मार्गदर्शिका (रंग मनोविज्ञान)",
        guideDesc: "हम रंग मनोविज्ञान का उपयोग करते हैं ताकि आप एक नज़र में अपने खाते की स्थिति समझ सकें:",
        maturedLabel: "परिपक्व (पूर्ण बचत)",
        onTrackLabel: "समय पर (सुरक्षित)",
        dueSoonLabel: "जल्द देय (आने वाला)",
        overdueLabel: "बकाया (विलंब शुल्क लागू)",
        fineDetails: "विलंब शुल्क का विवरण",
        denomination: "मासिक किस्त",
        fineRate: "जुर्माना दर (1% प्रति माह)",
        totalOverdue: "कुल बकाया राशि",
        outstandingAlert: "भुगतान चक्र छूट जाने के कारण देर से भुगतान का जुर्माना लगाया गया है।"
    },
    lh: {
        completed: "Congratulations! Aapka savings plan completely mature aur complete ho chuka hai.",
        overdue: (months: number, fine: number) => `⚠️ Payment ${months} mahine se late hai. Late fine (₹${fine}) add ho gaya hai. Please jaldi clear karein.`,
        dueSoon: (days: number, agentName?: string) => `📅 Next installment due hone wali hai. Please ${days} days me agent ${agentName || ""} ke liye cash ready rakhein.`,
        onTrack: "Aapke sabhi installments bilkul time par hain. Sovereign government backing se invest secure hai.",
        guideTitle: "Passbook Status Guide (Color Psychology)",
        guideDesc: "Color psychology se aap apne account ki exact status easily samajh sakte hain:",
        maturedLabel: "Matured (Complete)",
        onTrackLabel: "On Track (Safe)",
        dueSoonLabel: "Due Soon (Jald)",
        overdueLabel: "Overdue (Fine Added)",
        fineDetails: "Late Fine Calculation Details",
        denomination: "Monthly Installment",
        fineRate: "Fine Rate (1% per month)",
        totalOverdue: "Total Outstanding Amount",
        outstandingAlert: "Installment cycle miss ho jaane ki wajah se late fine calculation apply hua hai."
    }
};

export default function Dashboard() {
    const router = useRouter();
    const { t, locale } = useTranslation();
    const { settings } = useSettings();

    // User Profile & Linked accounts state
    const [token, setToken] = useState<string | null>(null);
    const [userProfile, setUserProfile] = useState<any | null>(null);
    const [linkedAccounts, setLinkedAccounts] = useState<CustomerAccount[]>([]);
    
    // UI states
    const [selectedAccountIndex, setSelectedAccountIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [todayMs] = useState(() => Date.now());

    // Link Account Modal states
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
    const [linkAccountNo, setLinkAccountNo] = useState("");
    const [linkHolderName, setLinkHolderName] = useState("");
    const [linkError, setLinkError] = useState("");
    const [linkLoading, setLinkLoading] = useState(false);

    // Fetch user and accounts
    const fetchUserData = async (authToken: string) => {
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
                    if (data.linkedAccounts && data.linkedAccounts.length > 0) {
                        setSelectedAccountIndex(0);
                    }
                } else {
                    handleLogout();
                }
            } else {
                handleLogout();
            }
        } catch (err) {
            console.error("Fetch profile error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (!storedToken) {
            router.replace("/login");
            return;
        }
        setToken(storedToken);

        const timer = setTimeout(() => {
            fetchUserData(storedToken);
        }, 0);

        return () => clearTimeout(timer);
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        router.replace("/login");
    };

    // Link Account
    const handleLinkAccountSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLinkError("");

        if (!linkAccountNo.trim() || !linkHolderName.trim()) {
            setLinkError("All fields are required.");
            return;
        }

        setLinkLoading(true);
        try {
            const res = await fetch(apiUrl("/api/auth/link"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({
                    accountNo: linkAccountNo.trim(),
                    holderName: linkHolderName.trim(),
                }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setLinkedAccounts(data.linkedAccounts || []);
                setSelectedAccountIndex((data.linkedAccounts || []).length - 1);
                setIsLinkModalOpen(false);
                setLinkAccountNo("");
                setLinkHolderName("");
            } else {
                setLinkError(data.message || "Failed to link account. Please verify.");
            }
        } catch {
            setLinkError("Connection issue. Please verify server state.");
        } finally {
            setLinkLoading(false);
        }
    };

    // Unlink Account
    const handleUnlinkAccount = async (accountNo: string) => {
        if (!confirm(locale === "hi" ? "क्या आप इस खाते को अपनी प्रोफ़ाइल से अलग करना चाहते हैं?" : "Are you sure you want to unlink this account?")) {
            return;
        }

        try {
            const res = await fetch(apiUrl("/api/auth/unlink"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({ accountNo }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                const updatedList = data.linkedAccounts || [];
                setLinkedAccounts(updatedList);
                setSelectedAccountIndex(0);
            } else {
                alert(data.message || "Unlinking failed.");
            }
        } catch {
            alert("Error connecting to server.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-3">
                    <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Loading Portfolio Details...</p>
                </div>
            </div>
        );
    }

    // Consolidated metrics
    const totalLinkedCount = linkedAccounts.length;
    const activeAccountsCount = linkedAccounts.filter(a => a.status !== "Completed").length;
    const unifiedBalance = linkedAccounts.reduce((sum, a) => sum + (a.totalAmount || 0), 0);
    const unifiedMonthlyInstallment = linkedAccounts.reduce((sum, a) => sum + (a.monthlyAmount || 0), 0);

    // Active Switcher account selection
    const selectedAccount = linkedAccounts.length > 0 && selectedAccountIndex < linkedAccounts.length
        ? linkedAccounts[selectedAccountIndex]
        : null;

    // Calculate details for color psychology & fine
    const accountStatusDetails = (() => {
        if (!selectedAccount) return null;

        const isCompleted = selectedAccount.paidMonths >= selectedAccount.durationMonths || selectedAccount.status === "Completed";
        
        let isOverdue = false;
        let isDueSoon = false;
        let overdueMonths = 0;
        let fine = 0;
        let daysLeft = 0;

        if (selectedAccount.dueDate && !isCompleted) {
            const today = new Date();
            const due = new Date(selectedAccount.dueDate);
            
            // Difference in months
            const yearDiff = today.getFullYear() - due.getFullYear();
            const monthDiff = today.getMonth() - due.getMonth();
            const diffMonths = yearDiff * 12 + monthDiff;

            if (diffMonths > 0) {
                isOverdue = true;
                overdueMonths = diffMonths;
            } else {
                const timeDiff = due.getTime() - today.getTime();
                daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
                if (daysLeft >= 0 && daysLeft <= 10) {
                    isDueSoon = true;
                }
            }
        }

        const fineCalc = computeDynamicFine(
            selectedAccount.monthlyAmount,
            overdueMonths,
            selectedAccount.scheme,
            settings.rdTypes
        );
        fine = fineCalc.totalFine;
        const fineRuleLabel = fineCalc.fineRuleLabel;

        // Determine theme strings
        let themeName: "emerald" | "rose" | "amber" | "blue" = "blue";
        let cardBg = "from-blue-50/90 to-indigo-50/20 border-blue-100 shadow-blue-500/5";
        let textColor = "text-blue-800";
        let progressColor = "stroke-blue-600";
        let progressStopColor = "#2563eb";
        let badgeStyle = "bg-blue-100 text-blue-800 border-blue-200";
        let statusBadgeText = "Active / On Track";
        let statusMsg = localizedStatus[locale]?.onTrack || localizedStatus.en.onTrack;

        if (isCompleted) {
            themeName = "emerald";
            cardBg = "from-emerald-50/90 to-teal-50/20 border-emerald-100 shadow-emerald-500/5";
            textColor = "text-emerald-800";
            progressColor = "stroke-emerald-600";
            progressStopColor = "#10b981";
            badgeStyle = "bg-emerald-100 text-emerald-800 border-emerald-200";
            statusBadgeText = "Matured";
            statusMsg = localizedStatus[locale]?.completed || localizedStatus.en.completed;
        } else if (isOverdue) {
            themeName = "rose";
            cardBg = "from-rose-50/90 to-red-50/20 border-rose-100 shadow-rose-500/5";
            textColor = "text-rose-800";
            progressColor = "stroke-rose-600";
            progressStopColor = "#f43f5e";
            badgeStyle = "bg-rose-100 text-rose-800 border-rose-200";
            statusBadgeText = "Overdue / Late";
            statusMsg = typeof localizedStatus[locale]?.overdue === "function" 
                ? localizedStatus[locale].overdue(overdueMonths, fine)
                : localizedStatus.en.overdue(overdueMonths, fine);
        } else if (isDueSoon) {
            themeName = "amber";
            cardBg = "from-amber-50/90 to-orange-50/20 border-amber-100 shadow-amber-500/5";
            textColor = "text-amber-800";
            progressColor = "stroke-amber-500";
            progressStopColor = "#f59e0b";
            badgeStyle = "bg-amber-100 text-amber-800 border-amber-200";
            statusBadgeText = "Payment Due Soon";
            statusMsg = typeof localizedStatus[locale]?.dueSoon === "function"
                ? localizedStatus[locale].dueSoon(daysLeft, settings.agentName)
                : localizedStatus.en.dueSoon(daysLeft, settings.agentName);
        }

        return {
            isCompleted,
            isOverdue,
            isDueSoon,
            overdueMonths,
            fine,
            fineRuleLabel,
            daysLeft,
            themeName,
            cardBg,
            textColor,
            progressColor,
            progressStopColor,
            badgeStyle,
            statusBadgeText,
            statusMsg
        };
    })();

    // Projections for active account graph
    let chartData: any[] = [];
    let remainingMonths = 0;
    let totalExpected = 0;
    let remainingAmount = 0;
    let due: Date | null = null;
    let maturity: Date | null = null;

    if (selectedAccount) {
        remainingMonths = Math.max(selectedAccount.durationMonths - selectedAccount.paidMonths, 0);
        totalExpected = selectedAccount.durationMonths * selectedAccount.monthlyAmount;
        remainingAmount = totalExpected - selectedAccount.totalAmount;
        
        due = selectedAccount.dueDate ? new Date(selectedAccount.dueDate) : null;
        maturity = selectedAccount.maturityDate ? new Date(selectedAccount.maturityDate) : null;

        const step = Math.max(1, Math.floor(selectedAccount.durationMonths / 6));
        for (let i = 0; i <= selectedAccount.durationMonths; i += step) {
            chartData.push({
                month: `Mo ${i}`,
                Saved: i <= selectedAccount.paidMonths ? i * selectedAccount.monthlyAmount : undefined,
                Target: i * selectedAccount.monthlyAmount,
            });
        }
        if (chartData.length > 0 && chartData[chartData.length - 1].month !== `Mo ${selectedAccount.durationMonths}`) {
            chartData.push({
                month: `Mo ${selectedAccount.durationMonths}`,
                Saved: selectedAccount.paidMonths === selectedAccount.durationMonths ? totalExpected : undefined,
                Target: totalExpected,
            });
        }
    }

    // Dynamic Circular Progress parameters
    const circleSize = 150;
    const strokeWidth = 10;
    const radius = (circleSize - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progressPercent = selectedAccount ? Math.min(Math.max((selectedAccount.paidMonths / selectedAccount.durationMonths) * 100, 0), 100) : 0;
    const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

    const translate = localizedStatus[locale] || localizedStatus.en;
    const maturityAlert = selectedAccount
        ? getMaturityAlertInfo(selectedAccount.maturityDate, selectedAccount.status)
        : { daysToMaturity: null, isMaturingSoon: false, isMaturityReached: false, maturityAlertLabel: "" };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-[calc(100vh-80px)] bg-slate-50/50 p-4 md:p-8"
        >
            <div className="max-w-7xl mx-auto space-y-6">

                {/* WELCOME HERO */}
                <div className="relative bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)] overflow-hidden">
                    <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
                    
                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
                                    {t("dashboard.welcome", { name: userProfile?.name || "Customer" })}
                                </h1>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 max-w-2xl leading-relaxed">
                                {t("dashboard.subtitle")}
                            </p>
                        </div>
                        
                        <div className="flex gap-2.5 flex-wrap">
                            {userProfile?.role !== "legacy_customer" && (
                                <button
                                    onClick={() => setIsLinkModalOpen(true)}
                                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-750 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                                >
                                    <span>➕</span> {t("dashboard.addAccountBtn")}
                                </button>
                            )}
                            <a 
                                href={formatTelHref(settings.contactPhone)} 
                                className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200/50 flex items-center gap-1.5 transition"
                            >
                                {t("dashboard.callAgent")}
                            </a>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200/50 transition cursor-pointer"
                            >
                                {t("dashboard.logout")}
                            </button>
                        </div>
                    </div>
                </div>

                {/* CONSOLIDATED METRICS GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {userProfile?.role === "legacy_customer" ? (
                        <DashboardCard 
                            title={t("dashboard.scheme")} 
                            value={selectedAccount?.scheme || "N/A"} 
                            subtitle={`Status: ${selectedAccount?.status || "Active"}`}
                            icon="📂" 
                        />
                    ) : (
                        <DashboardCard 
                            title={t("dashboard.totalAccounts")} 
                            value={String(totalLinkedCount)} 
                            subtitle={`${activeAccountsCount} Active Schemes`}
                            icon="📂" 
                        />
                    )}
                    <DashboardCard 
                        title={t("dashboard.unifiedSavings")} 
                        value={`₹${unifiedBalance.toLocaleString("en-IN")}`} 
                        subtitle="Total savings amount"
                        icon="📈" 
                    />
                    <DashboardCard 
                        title={t("dashboard.unifiedInstallment")} 
                        value={`₹${unifiedMonthlyInstallment.toLocaleString("en-IN")}`} 
                        subtitle={userProfile?.role === "legacy_customer" ? "Monthly savings contribution" : "Combined monthly savings"}
                        icon="💰" 
                    />
                    <DashboardCard 
                        title="Authorized Office" 
                        value={settings.officeAddress} 
                        subtitle={settings.contactPhone}
                        icon="🏛️" 
                    />
                </div>

                {linkedAccounts.length === 0 ? (
                    /* EMPTY STATE */
                    <div className="bg-white border border-slate-100 rounded-3xl p-10 text-center space-y-4 shadow-sm">
                        <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-3xl">
                            🗂️
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-800">{t("dashboard.noAccounts")}</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                            To view your passbook balances and track savings milestones, link your account numbers.
                        </p>
                        <button
                            onClick={() => setIsLinkModalOpen(true)}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                        >
                            🔗 {t("dashboard.addAccountBtn")}
                        </button>
                    </div>
                ) : (
                    <>
                        {/* ACCOUNT SWITCHER TABS */}
                        {userProfile?.role !== "legacy_customer" && (
                            <div className="flex gap-2 overflow-x-auto pb-1.5 shrink-0">
                                {linkedAccounts.map((account, idx) => (
                                    <button
                                        key={account.phone}
                                        onClick={() => setSelectedAccountIndex(idx)}
                                        className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                            selectedAccountIndex === idx
                                                ? "bg-slate-900 text-white shadow-sm border border-slate-900"
                                                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
                                        }`}
                                    >
                                        💳 {account.scheme} ({account.phone.slice(-4)})
                                    </button>
                                ))}
                            </div>
                        )}

                        {selectedAccount && accountStatusDetails && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {(maturityAlert.isMaturingSoon || maturityAlert.isMaturityReached) && (
                                    <div className="lg:col-span-3 p-4 md:p-5 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-start sm:items-center gap-3">
                                            <span className="text-xl">🔔</span>
                                            <div className="text-xs">
                                                <p className="font-extrabold text-amber-900">
                                                    Maturity Alert: {maturityAlert.maturityAlertLabel}
                                                </p>
                                                <p className="text-amber-700 mt-0.5">
                                                    Your {selectedAccount.scheme} account (#{selectedAccount.phone}) is approaching maturity
                                                    {maturity ? ` on ${maturity.toLocaleDateString("en-IN", { dateStyle: "long" })}` : ""}. Please contact {settings.agentName} for maturity processing.
                                                </p>
                                            </div>
                                        </div>
                                        <a
                                            href={formatWhatsAppUrl(
                                                settings.contactPhone,
                                                `Hello ${settings.agentName}, my ${selectedAccount.scheme} account (${selectedAccount.phone}) is nearing maturity. Please guide me on maturity steps.`
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-xl shrink-0 self-start sm:self-auto"
                                        >
                                            💬 Contact Agent
                                        </a>
                                    </div>
                                )}
                                
                                {/* COLOR PSYCHOLOGY THEMED ACCOUNT SUMMARY BANNER */}
                                <div className={`lg:col-span-3 bg-gradient-to-r ${accountStatusDetails.cardBg} border rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition duration-300`}>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${accountStatusDetails.badgeStyle}`}>
                                                {accountStatusDetails.statusBadgeText}
                                            </span>
                                            <span className="text-xs font-bold text-slate-500 font-mono">A/C: {selectedAccount.phone}</span>
                                        </div>
                                        <h2 className={`text-sm md:text-base font-extrabold ${accountStatusDetails.textColor} leading-snug`}>
                                            {accountStatusDetails.statusMsg}
                                        </h2>
                                        <p className="text-xs text-slate-400 font-medium">
                                            {localizedStatus[locale]?.guideDesc || localizedStatus.en.guideDesc}
                                        </p>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 border-l border-slate-200/50 pl-0 md:pl-8">
                                        <div className="text-center bg-white/80 backdrop-blur-sm border border-slate-100 p-4 rounded-2xl min-w-28 shadow-sm">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Installment</p>
                                            <p className="text-base font-black text-slate-800 mt-0.5">₹{selectedAccount.monthlyAmount.toLocaleString("en-IN")}</p>
                                        </div>
                                        <div className="text-center bg-white/80 backdrop-blur-sm border border-slate-100 p-4 rounded-2xl min-w-28 shadow-sm">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Months Saved</p>
                                            <p className="text-base font-black text-slate-800 mt-0.5">{selectedAccount.paidMonths} / {selectedAccount.durationMonths}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* DETAILS MAPPING & FINE CALCULATIONS */}
                                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                                                {t("dashboard.accountDetails")}
                                            </h2>
                                            {userProfile?.role !== "legacy_customer" && (
                                                <button
                                                    onClick={() => handleUnlinkAccount(selectedAccount.phone)}
                                                    className="px-2.5 py-1 text-[10px] font-bold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition cursor-pointer border border-rose-100"
                                                >
                                                    {t("dashboard.unlinkBtn")}
                                                </button>
                                            )}
                                        </div>
                                        
                                        <div className="space-y-3.5 divide-y divide-slate-100 text-xs">
                                            <DetailRow label={t("dashboard.accountNo")} value={selectedAccount.phone} />
                                            <DetailRow label={t("dashboard.scheme")} value={selectedAccount.scheme} />
                                            <DetailRow label="Account Holder" value={selectedAccount.name} />
                                            <DetailRow label={t("dashboard.monthlyContrib")} value={`₹${selectedAccount.monthlyAmount.toLocaleString("en-IN")}`} />
                                            <DetailRow label={t("dashboard.nextDue")} value={due ? due.toLocaleDateString("en-IN", { dateStyle: "long" }) : "N/A"} />
                                            <DetailRow label={t("dashboard.estMaturity")} value={maturity ? maturity.toLocaleDateString("en-IN", { dateStyle: "long" }) : "N/A"} />
                                            <DetailRow label={t("dashboard.status")} value={selectedAccount.status} />
                                        </div>

                                        {/* Default Fine breakdown block if overdue */}
                                        {accountStatusDetails.isOverdue && (
                                            <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-2 text-xs">
                                                <p className="font-bold text-rose-800 uppercase tracking-wider text-[10px] flex items-center gap-1">
                                                    <span>⚠️</span> {translate.fineDetails}
                                                </p>
                                                <div className="space-y-1 text-slate-600 font-medium">
                                                    <div className="flex justify-between">
                                                        <span>{translate.denomination}:</span>
                                                        <span>₹{selectedAccount.monthlyAmount}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Overdue Period:</span>
                                                        <span className="font-bold text-rose-600">{accountStatusDetails.overdueMonths} month(s)</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Fine Rule:</span>
                                                        <span>{accountStatusDetails.fineRuleLabel}</span>
                                                    </div>
                                                    <div className="flex justify-between pt-1 border-t border-rose-200/50 text-rose-700 font-extrabold">
                                                        <span>Late Fine:</span>
                                                        <span>₹{accountStatusDetails.fine}</span>
                                                    </div>
                                                    <div className="flex justify-between text-rose-800 font-black text-sm">
                                                        <span>{translate.totalOverdue}:</span>
                                                        <span>₹{(selectedAccount.monthlyAmount * accountStatusDetails.overdueMonths + accountStatusDetails.fine).toLocaleString("en-IN")}</span>
                                                    </div>
                                                </div>
                                                <p className="text-[10px] text-rose-500 font-bold leading-normal pt-1">
                                                    {translate.outstandingAlert}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Quick metrics */}
                                    <div className="border-t border-slate-100 pt-4 mt-6 grid grid-cols-2 gap-4">
                                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t("dashboard.remainingTarget")}</p>
                                            <p className="text-xs font-black text-slate-800 mt-1">₹{remainingAmount.toLocaleString("en-IN")}</p>
                                        </div>
                                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Saved</p>
                                            <p className="text-xs font-black text-slate-800 mt-1">₹{selectedAccount.totalAmount.toLocaleString("en-IN")}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* PROJECTIONS CHART */}
                                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                                    <div>
                                        <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                                            Savings Progress Projection
                                        </h2>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Visual representation of paid savings vs total plan duration target.
                                        </p>
                                    </div>
                                    <div className="h-64 mt-6">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#c7d2fe" stopOpacity={0.4} />
                                                        <stop offset="95%" stopColor="#c7d2fe" stopOpacity={0.0} />
                                                    </linearGradient>
                                                    <linearGradient id="colorSaved" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor={accountStatusDetails.progressStopColor} stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor={accountStatusDetails.progressStopColor} stopOpacity={0.0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                                <Tooltip 
                                                    contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
                                                    labelStyle={{ fontWeight: "bold", fontSize: "11px", color: "#334155" }}
                                                />
                                                <Area type="monotone" dataKey="Target" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorTarget)" />
                                                <Area type="monotone" dataKey="Saved" stroke={accountStatusDetails.progressStopColor} strokeWidth={3} fillOpacity={1} fill="url(#colorSaved)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* MATURITY CIRCLE & LEGEND */}
                                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between items-center text-center">
                                    <h2 className="text-base font-extrabold text-slate-800 tracking-tight self-start">
                                        {t("dashboard.maturityCompletion")}
                                    </h2>
                                    
                                    {/* DYNAMIC METRIC CIRCULAR PROGRESS */}
                                    <div className="my-6 relative flex flex-col items-center justify-center">
                                        <svg height={circleSize} width={circleSize} className="transform -rotate-90">
                                            <defs>
                                                <linearGradient id="themeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" stopColor={accountStatusDetails.progressStopColor} />
                                                    <stop offset="100%" stopColor="#818cf8" />
                                                </linearGradient>
                                            </defs>
                                            
                                            {/* Track */}
                                            <circle
                                                stroke="#f1f5f9"
                                                fill="transparent"
                                                strokeWidth={strokeWidth}
                                                r={radius}
                                                cx={circleSize / 2}
                                                cy={circleSize / 2}
                                            />

                                            {/* Progress */}
                                            <motion.circle
                                                stroke="url(#themeGradient)"
                                                fill="transparent"
                                                strokeWidth={strokeWidth}
                                                strokeDasharray={circumference}
                                                initial={{ strokeDashoffset: circumference }}
                                                animate={{ strokeDashoffset }}
                                                transition={{ duration: 1.2, ease: "easeOut" }}
                                                strokeLinecap="round"
                                                r={radius}
                                                cx={circleSize / 2}
                                                cy={circleSize / 2}
                                            />
                                        </svg>

                                        {/* Value inside */}
                                        <div className="absolute flex flex-col items-center justify-center">
                                            <span className="text-2xl font-extrabold text-slate-800 tracking-tight">
                                                {Math.round(progressPercent)}%
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                                {selectedAccount.paidMonths} / {selectedAccount.durationMonths}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="w-full">
                                        <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                                            {t("dashboard.progressText", { percent: String(Math.round(progressPercent)) })}
                                        </p>
                                    </div>
                                </div>

                                {/* PASSBOOK COLOR PSYCHOLOGY EXPLAINER GUIDE */}
                                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase">
                                                {translate.guideTitle}
                                            </h3>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {translate.guideDesc}
                                            </p>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                            <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl">
                                                <span className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] text-white">✓</span>
                                                <div>
                                                    <p className="font-bold text-emerald-800">{translate.maturedLabel}</p>
                                                    <p className="text-[10px] text-emerald-600/80 font-medium">All 60/120 installments completed</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-2xl">
                                                <span className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-[10px] text-white">🗹</span>
                                                <div>
                                                    <p className="font-bold text-blue-800">{translate.onTrackLabel}</p>
                                                    <p className="text-[10px] text-blue-600/80 font-medium">Payment is completely up-to-date</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-2xl">
                                                <span className="w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-[10px] text-white">⏳</span>
                                                <div>
                                                    <p className="font-bold text-amber-800">{translate.dueSoonLabel}</p>
                                                    <p className="text-[10px] text-amber-600/80 font-medium">Next due date within 10 days</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-100 rounded-2xl">
                                                <span className="w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center text-[10px] text-white">⚠️</span>
                                                <div>
                                                    <p className="font-bold text-rose-800">{translate.overdueLabel}</p>
                                                    <p className="text-[10px] text-rose-600/80 font-medium">Missed due date. Late fine applied</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* PAYMENT & COLLECTION HISTORY */}
                                {selectedAccount.collections && selectedAccount.collections.length > 0 && (
                                    <div className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                                        <div>
                                            <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                                                Recent Payment Receipts
                                            </h2>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                Recorded installment collections for account #{selectedAccount.phone}.
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                                            {selectedAccount.collections.map((col) => (
                                                <div
                                                    key={col._id}
                                                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 space-y-1.5"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-extrabold text-slate-800">
                                                            ₹{col.amountReceived.toLocaleString("en-IN")} ({col.monthsPaid}m)
                                                        </span>
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                            Paid • {col.collectionCycle}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-600 font-medium">
                                                        Months: {col.monthsList?.join(", ")}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-semibold">
                                                        <span>
                                                            Mode: {col.paymentMode === "UPI" ? `UPI (${col.upiAccount || "UPI"})` : col.paymentMode === "Agent Paid" ? (col.customerSettled ? "Agent Paid (Settled)" : "Paid by Agent (Due)") : "Cash"}
                                                        </span>
                                                        {col.collectedBy && <span>• By {col.collectedBy}</span>}
                                                        {col.fineWaived && <span className="text-emerald-600">• Fine Waived</span>}
                                                        {!col.fineWaived && (col.fineCollected || 0) > 0 && (
                                                            <span className="text-rose-600">• Fine ₹{col.fineCollected}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        )}
                    </>
                )}

                {/* Feedback review box */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                    <div className="bg-slate-900 text-slate-400 p-6 rounded-3xl flex flex-col justify-between shadow-md relative overflow-hidden">
                        <div className="absolute right-0 bottom-0 w-44 h-44 bg-blue-500/10 rounded-full blur-2xl" />
                        <div className="relative space-y-4">
                            <h3 className="text-white font-extrabold text-sm uppercase tracking-wider">India Post Authorized Services</h3>
                            <p className="text-xs leading-relaxed">
                                {settings.agentName} acts as a licensed agent of {settings.officeAddress}, facilitating door-to-door deposit collection, passbook entries, and document synchronization under sovereign rules of Ministry of Finance, Government of India.
                            </p>
                        </div>
                        <div className="relative mt-8 flex flex-wrap gap-3">
                            <a 
                                href={formatWhatsAppUrl(settings.contactPhone)} 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                            >
                                💬 WhatsApp Advisor
                            </a>
                        </div>
                    </div>

                    <FeedbackForm />
                </div>

            </div>

            {/* LINK ACCOUNT DIALOG MODAL */}
            <AnimatePresence>
                {isLinkModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-7 max-w-md w-full relative shadow-2xl"
                        >
                            <button 
                                onClick={() => setIsLinkModalOpen(false)}
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition text-sm font-extrabold cursor-pointer"
                            >
                                ✕
                            </button>

                            <div className="mb-6">
                                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                                    {t("dashboard.linkModalTitle")}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    {t("dashboard.linkModalSub")}
                                </p>
                            </div>

                            {linkError && (
                                <div className="mb-4 p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium">
                                    ⚠️ {linkError}
                                </div>
                            )}

                            <form onSubmit={handleLinkAccountSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        {t("dashboard.accountNo")}
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder="Enter Account Number" 
                                        value={linkAccountNo}
                                        onChange={(e) => setLinkAccountNo(e.target.value)}
                                        disabled={linkLoading}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        {t("dashboard.holderNameLabel")}
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder={t("dashboard.holderNamePlaceholder")} 
                                        value={linkHolderName}
                                        onChange={(e) => setLinkHolderName(e.target.value)}
                                        disabled={linkLoading}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition"
                                    />
                                </div>

                                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsLinkModalOpen(false)}
                                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold rounded-xl transition cursor-pointer"
                                    >
                                        {t("dashboard.cancel")}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={linkLoading}
                                        className="px-5 py-2 bg-blue-600 hover:bg-blue-750 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1"
                                    >
                                        {linkLoading ? t("dashboard.linking") : t("dashboard.linkConfirm")}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// Sub-Component: Details Row
function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-center pt-3.5">
            <span className="text-slate-500 font-medium">{label}</span>
            <span className="font-bold text-slate-800 text-right">{value}</span>
        </div>
    );
}

// Sub-Component: Dashboard Card
type DashboardCardProps = {
    title: string;
    value: string;
    subtitle: string;
    icon: string;
};
function DashboardCard({ title, value, subtitle, icon }: DashboardCardProps) {
    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-[0_10px_30px_rgba(0,0,0,0.01)] hover:-translate-y-1 hover:shadow-md transition duration-300">
            <div className="flex justify-between items-start">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{title}</span>
                <span className="text-xl p-1 bg-slate-50 rounded-lg">{icon}</span>
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 mt-3 tracking-tight">
                {value}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
                {subtitle}
            </p>
        </div>
    );
}

// Sub-Component: Interactive Feedback Form
function FeedbackForm() {
    const { t } = useTranslation();
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const submitFeedback = async () => {
        if (!message.trim()) return;
        setSending(true);
        try {
            const res = await fetch(apiUrl("/api/feedback"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
                body: JSON.stringify({ rating, message: message.trim() }),
            });

            if (res.ok) {
                setSuccessMessage(t("dashboard.feedbackSuccess"));
                setMessage("");
                setRating(5);
                setTimeout(() => setSuccessMessage(""), 5000);
            } else {
                alert("Failed to submit feedback. Please try again.");
            }
        } catch (err) {
            console.error(err);
            alert("Error sending feedback.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col justify-between">
            <div>
                <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                    {t("dashboard.submitFeedback")}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                    {t("dashboard.feedbackDesc")}
                </p>
            </div>

            {successMessage ? (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="my-auto py-8 text-center text-emerald-600 font-bold text-sm"
                >
                    🎉 {successMessage}
                </motion.div>
            ) : (
                <div className="space-y-4 mt-5">
                    {/* Star Selection */}
                    <div>
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">{t("dashboard.yourRating")}</span>
                        <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(null)}
                                    className="p-1 text-2xl transition-all scale-100 active:scale-90 cursor-pointer"
                                >
                                    <span className={star <= (hoverRating ?? rating) ? "text-amber-400" : "text-slate-200"}>
                                        ★
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Message Area */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex justify-between">
                            <span>{t("dashboard.yourMessage")}</span>
                            <span className="text-[10px] text-slate-400 lowercase font-medium">
                                {t("dashboard.charsLeft", { chars: String(message.length) })}
                            </span>
                        </label>
                        <textarea
                            placeholder={t("dashboard.messagePlaceholder")}
                            value={message}
                            onChange={(e) => setMessage(e.target.value.slice(0, 200))}
                            maxLength={200}
                            rows={3}
                            disabled={sending}
                            className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none transition resize-none"
                        />
                    </div>

                    {/* Submit Button */}
                    <button 
                        onClick={submitFeedback} 
                        disabled={sending || !message.trim()}
                        className="w-full py-3 bg-slate-850 hover:bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition disabled:opacity-55 flex items-center justify-center gap-2 cursor-pointer"
                    >
                        {sending ? t("dashboard.submittingReviewBtn") : t("dashboard.submitReviewBtn")}
                    </button>
                </div>
            )}
        </div>
    );
}
