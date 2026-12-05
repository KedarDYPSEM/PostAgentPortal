"use client";

import { useEffect, useState, useMemo } from "react";
import { apiUrl } from "@/lib/api";
import { shareOrDownloadBase64File } from "@/lib/capacitor";
import { useSettings, formatWhatsAppUrl } from "@/lib/settings";
import { motion, AnimatePresence } from "framer-motion";

type PaymentMode = "Cash" | "UPI" | "Agent Paid";
type PaymentModeFilter = "All" | "Cash" | "UPI" | "AgentPaidAll" | "AgentPaidDue" | "AgentPaidSettled";

type CollectionDetails = {
    _id: string;
    accountNo: string;
    customerName: string;
    scheme?: string;
    monthlyAmount: number;
    monthsPaid: number;
    principalAmount?: number;
    expectedFine?: number;
    fineCollected?: number;
    waivedFine?: number;
    fineWaived?: boolean;
    amountReceived: number;
    paymentMode?: PaymentMode;
    upiAccount?: string;
    collectedBy?: string;
    customerSettled?: boolean;
    settledAt?: string | null;
    settledMode?: string;
    settledUpiAccount?: string;
    remarks?: string;
    monthsList: string[];
    collectionCycle: string;
    collectedAt: string;
};

type CustomerAccount = {
    _id: string;
    name: string;
    accountNo: string;
    mobileNumber?: string;
    scheme: string;
    schemeName: string;
    monthlyAmount: number;
    paidMonths: number;
    durationMonths: number;
    totalAmount?: number;
    startDate?: string | null;
    dueDate: string | null;
    maturityDate?: string | null;
    status: string;
    daysToMaturity?: number | null;
    isMaturingSoon?: boolean;
    isMaturityReached?: boolean;
    maturityAlertLabel?: string;
    isOverdue: boolean;
    overdueMonths: number;
    finePerMonth: number;
    fineRuleLabel: string;
    fine: number;
    isCollected: boolean;
    collectionDetails: CollectionDetails | null;
};

export default function CollectionsPage() {
    const { settings } = useSettings();

    const [cycle, setCycle] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        return `${year}-${month}`;
    });
    const [accounts, setAccounts] = useState<CustomerAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // Filters
    const [filterTab, setFilterTab] = useState<"All" | "Paid" | "Pending" | "AgentDue">("All");
    const [schemeFilter, setSchemeFilter] = useState<string>("All");
    const [collectorFilter, setCollectorFilter] = useState<string>("All");
    const [paymentModeFilter, setPaymentModeFilter] = useState<PaymentModeFilter>("All");

    // Agent Paid KPI Modal State
    const [showAgentPaidModal, setShowAgentPaidModal] = useState(false);
    const [agentModalTab, setAgentModalTab] = useState<"Due" | "All">("Due");

    // Collection Modal State
    const [collectingAccount, setCollectingAccount] = useState<CustomerAccount | null>(null);
    const [monthsToPay, setMonthsToPay] = useState(1);
    const [useCustomAmount, setUseCustomAmount] = useState(false);
    const [customAmountInput, setCustomAmountInput] = useState("0");
    const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
    const [upiAccount, setUpiAccount] = useState("");
    const [customUpiAccount, setCustomUpiAccount] = useState("");
    const [collectedBy, setCollectedBy] = useState("");
    const [customCollector, setCustomCollector] = useState("");
    const [fineAmountInput, setFineAmountInput] = useState("0");
    const [fineWaived, setFineWaived] = useState(false);
    const [remarks, setRemarks] = useState("");
    const [saving, setSaving] = useState(false);

    // Settle Agent-Paid Modal State
    const [settlingAccount, setSettlingAccount] = useState<CustomerAccount | null>(null);
    const [settledMode, setSettledMode] = useState<"Cash" | "UPI">("Cash");
    const [settledUpiAccount, setSettledUpiAccount] = useState("");
    const [settling, setSettling] = useState(false);

    // Quick Add Phone + WhatsApp Modal State
    const [whatsappTarget, setWhatsappTarget] = useState<CustomerAccount | null>(null);
    const [whatsappPhoneInput, setWhatsappPhoneInput] = useState("");
    const [savingPhone, setSavingPhone] = useState(false);

    const fetchCollections = async (targetCycle: string) => {
        if (!targetCycle) return;
        setLoading(true);
        setError("");
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(`/api/collections?cycle=${targetCycle}`), {
                headers: {
                    Authorization: `Bearer ${token || ""}`,
                },
            });
            if (!res.ok) throw new Error("Failed to fetch collections ledger");
            const data = await res.json();
            if (data.success) {
                setAccounts(data.data || []);
            } else {
                throw new Error(data.error || "Failed to fetch");
            }
        } catch (err: unknown) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Failed to fetch collections ledger.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!cycle) return;
        let active = true;
        const token = localStorage.getItem("adminToken");
        fetch(apiUrl(`/api/collections?cycle=${cycle}`), {
            headers: {
                Authorization: `Bearer ${token || ""}`,
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch collections ledger");
                return res.json();
            })
            .then((data) => {
                if (!active) return;
                if (data.success) {
                    setAccounts(data.data || []);
                    setError("");
                } else {
                    throw new Error(data.error || "Failed to fetch");
                }
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : "Failed to fetch collections ledger.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [cycle]);

    const handleCollectClick = (account: CustomerAccount) => {
        const defaultMonths = account.isOverdue ? Math.max(1, account.overdueMonths) : 1;
        const isSukanya =
            account.scheme.toUpperCase() === "SSY" ||
            (account.schemeName || "").toLowerCase().includes("sukanya");
        setCollectingAccount(account);
        setMonthsToPay(defaultMonths);
        setUseCustomAmount(isSukanya);
        setCustomAmountInput(String((account.monthlyAmount || 0) * defaultMonths));
        setPaymentMode("Cash");
        setUpiAccount(settings.upiAccounts[0] || "Primary UPI");
        setCustomUpiAccount("");
        setCollectedBy(settings.collectors[0] || settings.agentName || "");
        setCustomCollector("");
        setFineWaived(false);
        setFineAmountInput(String(account.fine || 0));
        setRemarks("");
    };

    const resolvedPrincipalAmount = useMemo(() => {
        if (!collectingAccount) return 0;
        if (!useCustomAmount) return collectingAccount.monthlyAmount * monthsToPay;
        const n = Number(customAmountInput);
        return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
    }, [collectingAccount, useCustomAmount, customAmountInput, monthsToPay]);

    const resolvedFineCollected = useMemo(() => {
        if (fineWaived) return 0;
        const n = Number(fineAmountInput);
        return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
    }, [fineWaived, fineAmountInput]);

    const handleSaveCollection = async () => {
        if (!collectingAccount) return;

        const finalUpi =
            paymentMode === "UPI"
                ? (upiAccount === "__custom__" ? customUpiAccount.trim() : upiAccount.trim())
                : "";

        if (paymentMode === "UPI" && !finalUpi) {
            alert("Please select or enter the UPI account.");
            return;
        }

        const finalCollector =
            collectedBy === "__custom__" ? customCollector.trim() : collectedBy.trim();

        setSaving(true);
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/collections/collect"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({
                    accountNo: collectingAccount.accountNo,
                    monthsPaid: monthsToPay,
                    cycle,
                    customAmount: useCustomAmount ? resolvedPrincipalAmount : undefined,
                    paymentMode,
                    upiAccount: finalUpi,
                    collectedBy: finalCollector,
                    fineAmount: resolvedFineCollected,
                    fineWaived,
                    remarks: remarks.trim(),
                }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setCollectingAccount(null);
                fetchCollections(cycle);
                setSearch("");
            } else {
                alert(data.error || "Failed to save collection");
            }
        } catch {
            alert("Error connecting to server.");
        } finally {
            setSaving(false);
        }
    };

    const handleOpenSettle = (account: CustomerAccount) => {
        setSettlingAccount(account);
        setSettledMode("Cash");
        setSettledUpiAccount(settings.upiAccounts[0] || "Primary UPI");
    };

    const handleConfirmSettle = async () => {
        if (!settlingAccount) return;
        if (settledMode === "UPI" && !settledUpiAccount.trim()) {
            alert("Please select a UPI account for customer repayment.");
            return;
        }
        setSettling(true);
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/collections/settle"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({
                    accountNo: settlingAccount.accountNo,
                    cycle,
                    settledMode,
                    settledUpiAccount: settledMode === "UPI" ? settledUpiAccount.trim() : "",
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setSettlingAccount(null);
                fetchCollections(cycle);
            } else {
                alert(data.error || "Failed to mark customer repayment");
            }
        } catch {
            alert("Error connecting to server.");
        } finally {
            setSettling(false);
        }
    };

    const handleResetCollection = async (accountNo: string) => {
        if (!confirm("Are you sure you want to reset this collection back to pending?")) {
            return;
        }

        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/collections/reset"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({
                    accountNo,
                    cycle,
                }),
            });

            if (res.ok) {
                fetchCollections(cycle);
            } else {
                const data = await res.json();
                alert(data.error || "Failed to reset collection status");
            }
        } catch {
            alert("Error connecting to server.");
        }
    };

    const buildReminderMessage = (account: CustomerAccount) => {
        const lines: string[] = [
            `Namaste ${account.name},`,
            `India Post ${account.schemeName || account.scheme} A/C: ${account.accountNo}`,
            `Monthly Deposit: ₹${account.monthlyAmount.toLocaleString("en-IN")}`,
        ];

        if (
            account.isCollected &&
            account.collectionDetails?.paymentMode === "Agent Paid" &&
            account.collectionDetails?.customerSettled === false
        ) {
            lines.push(
                `Your installment of ₹${account.collectionDetails.amountReceived.toLocaleString("en-IN")} (${account.collectionDetails.monthsList.join(", ")}) was paid by us on your behalf. Kindly reimburse at your convenience.`
            );
        } else if (!account.isCollected) {
            if (account.isOverdue) {
                const totalDue = account.monthlyAmount * account.overdueMonths + account.fine;
                lines.push(
                    `Installment is overdue by ${account.overdueMonths} month(s). Est. Fine: ₹${account.fine}. Total Payable: ₹${totalDue.toLocaleString("en-IN")}.`
                );
            } else if (account.dueDate) {
                lines.push(
                    `Next Due Date: ${new Date(account.dueDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}. Kindly keep the deposit ready.`
                );
            }
        }

        if ((account.isMaturingSoon || account.isMaturityReached) && account.maturityDate) {
            lines.push(
                `Maturity Alert: Your scheme ${account.maturityAlertLabel} (${new Date(account.maturityDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}). Please contact us for maturity documentation.`
            );
        }

        lines.push(`- ${settings.agentName} (${settings.contactPhone})`);
        return lines.join("\n");
    };

    const handleWhatsAppClick = (account: CustomerAccount) => {
        if (account.mobileNumber && account.mobileNumber.trim()) {
            const url = formatWhatsAppUrl(account.mobileNumber, buildReminderMessage(account));
            window.open(url, "_blank", "noopener,noreferrer");
        } else {
            setWhatsappTarget(account);
            setWhatsappPhoneInput("");
        }
    };

    const handleSavePhoneAndOpenWhatsApp = async () => {
        if (!whatsappTarget) return;
        const phoneVal = whatsappPhoneInput.trim();
        if (!phoneVal || phoneVal.replace(/\D/g, "").length < 10) {
            alert("Please enter a valid 10-digit WhatsApp / mobile number.");
            return;
        }
        setSavingPhone(true);
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(`/api/admin/control/update/${whatsappTarget._id}`), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({ mobileNumber: phoneVal }),
            });
            if (!res.ok) {
                alert("Failed to save phone number.");
                return;
            }
            const targetCopy = { ...whatsappTarget, mobileNumber: phoneVal };
            setAccounts((prev) =>
                prev.map((a) => (a._id === whatsappTarget._id ? { ...a, mobileNumber: phoneVal } : a))
            );
            setWhatsappTarget(null);
            window.open(
                formatWhatsAppUrl(phoneVal, buildReminderMessage(targetCopy)),
                "_blank",
                "noopener,noreferrer"
            );
        } catch {
            alert("Error saving phone number.");
        } finally {
            setSavingPhone(false);
        }
    };

    const coveredMonthsPreview = useMemo(() => {
        if (!collectingAccount) return [];
        const list = [];
        let current = collectingAccount.dueDate ? new Date(collectingAccount.dueDate) : new Date();
        for (let i = 0; i < monthsToPay; i++) {
            list.push(current.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }));
            const y = current.getUTCFullYear();
            const m = current.getUTCMonth();
            const d = current.getUTCDate();
            current = new Date(Date.UTC(y, m + 1, Math.min(d, 28)));
        }
        return list;
    }, [collectingAccount, monthsToPay]);

    const agentPaidAccounts = useMemo(
        () => accounts.filter((a) => a.isCollected && a.collectionDetails?.paymentMode === "Agent Paid"),
        [accounts]
    );

    const stats = useMemo(() => {
        const total = accounts.length;
        const collected = accounts.filter((a) => a.isCollected).length;
        const pending = total - collected;
        const totalCash = accounts.reduce((sum, a) => sum + (a.collectionDetails?.amountReceived || 0), 0);
        const agentDueAccounts = agentPaidAccounts.filter(
            (a) => a.collectionDetails?.customerSettled === false
        );
        const agentDueAmount = agentDueAccounts.reduce(
            (sum, a) => sum + (a.collectionDetails?.amountReceived || 0),
            0
        );
        const agentPaidTotalAmount = agentPaidAccounts.reduce(
            (sum, a) => sum + (a.collectionDetails?.amountReceived || 0),
            0
        );
        return {
            total,
            collected,
            pending,
            totalCash,
            agentDueCount: agentDueAccounts.length,
            agentDueAmount,
            agentPaidCount: agentPaidAccounts.length,
            agentPaidTotalAmount,
        };
    }, [accounts, agentPaidAccounts]);

    const availableCollectors = useMemo(() => {
        const set = new Set<string>(settings.collectors);
        accounts.forEach((a) => {
            if (a.collectionDetails?.collectedBy) set.add(a.collectionDetails.collectedBy);
        });
        return Array.from(set).filter(Boolean);
    }, [accounts, settings.collectors]);

    const processedAccounts = useMemo(() => {
        let list = [...accounts];

        const term = search.trim().toLowerCase();
        if (term) {
            list = list.filter(
                (a) =>
                    a.name.toLowerCase().includes(term) ||
                    a.accountNo.toLowerCase().includes(term) ||
                    (a.mobileNumber || "").includes(term) ||
                    (a.collectionDetails?.collectedBy || "").toLowerCase().includes(term)
            );
        }

        if (filterTab === "Paid") {
            list = list.filter((a) => a.isCollected);
        } else if (filterTab === "Pending") {
            list = list.filter((a) => !a.isCollected);
        } else if (filterTab === "AgentDue") {
            list = list.filter(
                (a) =>
                    a.isCollected &&
                    a.collectionDetails?.paymentMode === "Agent Paid" &&
                    a.collectionDetails?.customerSettled === false
            );
        }

        if (paymentModeFilter === "Cash") {
            list = list.filter((a) => a.isCollected && a.collectionDetails?.paymentMode === "Cash");
        } else if (paymentModeFilter === "UPI") {
            list = list.filter((a) => a.isCollected && a.collectionDetails?.paymentMode === "UPI");
        } else if (paymentModeFilter === "AgentPaidAll") {
            list = list.filter((a) => a.isCollected && a.collectionDetails?.paymentMode === "Agent Paid");
        } else if (paymentModeFilter === "AgentPaidDue") {
            list = list.filter(
                (a) =>
                    a.isCollected &&
                    a.collectionDetails?.paymentMode === "Agent Paid" &&
                    a.collectionDetails?.customerSettled === false
            );
        } else if (paymentModeFilter === "AgentPaidSettled") {
            list = list.filter(
                (a) =>
                    a.isCollected &&
                    a.collectionDetails?.paymentMode === "Agent Paid" &&
                    a.collectionDetails?.customerSettled === true
            );
        }

        if (schemeFilter !== "All") {
            list = list.filter((a) => a.scheme === schemeFilter);
        }

        if (collectorFilter !== "All") {
            list = list.filter((a) => a.collectionDetails?.collectedBy === collectorFilter);
        }

        list.sort((a, b) => a.accountNo.localeCompare(b.accountNo));
        return list;
    }, [accounts, search, filterTab, paymentModeFilter, schemeFilter, collectorFilter]);

    const currentCycleDisplay = useMemo(() => {
        if (!cycle) return "";
        const [y, m] = cycle.split("-");
        const date = new Date(parseInt(y), parseInt(m) - 1, 1);
        return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    }, [cycle]);

    const exportExcel = async (isPaid: boolean) => {
        const targetAccounts = accounts.filter((a) => (isPaid ? a.isCollected : !a.isCollected));
        const data = targetAccounts.map((a, idx) => ({
            "S.No": idx + 1,
            "Account Number": a.accountNo,
            "Customer Name": a.name,
            "Mobile / WhatsApp": a.mobileNumber || "-",
            "RD / Scheme": a.schemeName || a.scheme,
            "Monthly Installment": a.monthlyAmount,
            "Months Paid": isPaid ? a.collectionDetails?.monthsPaid || 0 : "-",
            "Fine Collected": isPaid ? a.collectionDetails?.fineCollected ?? 0 : "-",
            "Fine Waived": isPaid ? a.collectionDetails?.waivedFine ?? 0 : "-",
            "Amount Received": isPaid ? a.collectionDetails?.amountReceived || 0 : "-",
            "Payment Mode": isPaid ? a.collectionDetails?.paymentMode || "Cash" : "-",
            "UPI Account": isPaid ? a.collectionDetails?.upiAccount || "-" : "-",
            "Collected By": isPaid ? a.collectionDetails?.collectedBy || "-" : "-",
            "Customer Settled": isPaid
                ? a.collectionDetails?.paymentMode === "Agent Paid"
                    ? a.collectionDetails?.customerSettled
                        ? "Settled"
                        : "Due from Customer"
                    : "Yes"
                : "-",
            "Months Covered": isPaid ? a.collectionDetails?.monthsList?.join(", ") || "" : "-",
            "Overdue Months": !isPaid ? a.overdueMonths || 0 : "-",
            "Est. Fine": !isPaid ? a.fine || 0 : "-",
            "Next Due Date": a.dueDate ? new Date(a.dueDate).toLocaleDateString("en-IN") : "Matured",
        }));

        const title = isPaid ? "Paid_Customers_Report" : "Unpaid_Customers_Report";
        const sheetName = isPaid ? "Paid Customers" : "Unpaid Customers";

        const XLSX = await import("xlsx");
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        const fileName = `${title}_${cycle}.xlsx`;
        const base64 = XLSX.write(workbook, { bookType: "xlsx", type: "base64" });
        const shared = await shareOrDownloadBase64File(fileName, base64);
        if (!shared) {
            XLSX.writeFile(workbook, fileName);
        }
    };

    const exportPDF = async (isPaid: boolean) => {
        const targetAccounts = accounts.filter((a) => (isPaid ? a.isCollected : !a.isCollected));
        const { default: jsPDF } = await import("jspdf");
        const { default: autoTable } = await import("jspdf-autotable");
        const doc = new jsPDF();

        const title = isPaid
            ? `Paid Customers Collection Report - ${currentCycleDisplay}`
            : `Unpaid Customers Outstanding Report - ${currentCycleDisplay}`;

        doc.setFontSize(14);
        doc.text(title, 14, 15);
        doc.setFontSize(9.5);
        doc.text(`Authorized Agent: ${settings.agentName} (${settings.officeAddress}) | Ph: ${settings.contactPhone}`, 14, 21);

        const tableHeaders = isPaid
            ? ["A/C No", "Name", "Scheme", "Mode / By", "Fine", "Amt Recd", "Period"]
            : ["A/C No", "Name", "Scheme", "Denom.", "Mths Late", "Fine", "Next Due"];

        const tableRows = targetAccounts.map((a) => {
            if (isPaid) {
                const c = a.collectionDetails;
                const modeLabel =
                    c?.paymentMode === "UPI"
                        ? `UPI (${c.upiAccount || "-"})`
                        : c?.paymentMode === "Agent Paid"
                        ? c.customerSettled
                            ? "Agent Paid (Settled)"
                            : "Agent Paid (Due)"
                        : "Cash";
                return [
                    a.accountNo,
                    a.name,
                    a.scheme,
                    `${modeLabel} / ${c?.collectedBy || "-"}`,
                    c?.fineWaived ? "Waived" : `Rs. ${c?.fineCollected || 0}`,
                    `Rs. ${(c?.amountReceived || 0).toLocaleString("en-IN")}`,
                    c?.monthsList?.join(", ") || "",
                ];
            } else {
                return [
                    a.accountNo,
                    a.name,
                    a.scheme,
                    `Rs. ${a.monthlyAmount.toLocaleString("en-IN")}`,
                    a.overdueMonths || 0,
                    `Rs. ${a.fine.toLocaleString("en-IN")}`,
                    a.dueDate ? new Date(a.dueDate).toLocaleDateString("en-IN") : "Matured",
                ];
            }
        });

        autoTable(doc, {
            head: [tableHeaders],
            body: tableRows,
            startY: 26,
            styles: { fontSize: 7.5 },
            headStyles: { fillColor: isPaid ? [16, 185, 129] : [244, 63, 94] },
        });

        const fileName = isPaid ? `Paid_Report_${cycle}` : `Unpaid_Report_${cycle}`;
        const dataUri = doc.output("datauristring");
        const shared = await shareOrDownloadBase64File(`${fileName}.pdf`, dataUri);
        if (!shared) {
            doc.save(`${fileName}.pdf`);
        }
    };

    const renderModeBadge = (c: CollectionDetails) => {
        if (c.paymentMode === "UPI") {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                    📱 UPI{c.upiAccount ? ` • ${c.upiAccount}` : ""}
                </span>
            );
        }
        if (c.paymentMode === "Agent Paid") {
            return c.customerSettled ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                    🤝 Agent Paid • Settled ({c.settledMode || "Cash"})
                </span>
            ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">
                    🤝 Agent Paid • Due from Customer
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold">
                💵 Cash
            </span>
        );
    };

    const modalAgentPaidList = useMemo(() => {
        if (agentModalTab === "Due") {
            return agentPaidAccounts.filter((a) => a.collectionDetails?.customerSettled === false);
        }
        return agentPaidAccounts;
    }, [agentPaidAccounts, agentModalTab]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        Collection & Payment Tracker
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Track Cash, UPI, and Agent-Paid collections by collector, scheme type, maturity alerts, and send WhatsApp reminders.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start md:self-auto bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Cycle:</span>
                    <input
                        type="month"
                        value={cycle}
                        onChange={(e) => setCycle(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-lg px-2 py-1 outline-none focus:border-blue-500"
                    />
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-2xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700">
                    {error}
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <button
                    type="button"
                    onClick={() => {
                        setFilterTab("All");
                        setPaymentModeFilter("All");
                    }}
                    className="text-left bg-white border border-slate-100 hover:border-slate-300 rounded-2xl p-5 shadow-sm transition cursor-pointer"
                >
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Accounts</span>
                        <span className="text-sm p-1 bg-slate-50 rounded-lg border border-slate-100">💳</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-800 mt-3">{loading ? "..." : stats.total}</h3>
                    <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wide">Active portfolio</p>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setFilterTab("Paid");
                        setPaymentModeFilter("All");
                    }}
                    className="text-left bg-emerald-50/50 border border-emerald-100 hover:border-emerald-300 rounded-2xl p-5 shadow-sm transition cursor-pointer"
                >
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Collected / Paid</span>
                        <span className="text-sm p-1 bg-emerald-50 rounded-lg border border-emerald-200">✅</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-emerald-800 mt-3">{loading ? "..." : stats.collected}</h3>
                    <p className="text-[9px] text-emerald-500 mt-1 uppercase tracking-wide">Ticked in {currentCycleDisplay}</p>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setFilterTab("Pending");
                        setPaymentModeFilter("All");
                    }}
                    className="text-left bg-rose-50/50 border border-rose-100 hover:border-rose-300 rounded-2xl p-5 shadow-sm transition cursor-pointer"
                >
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Pending / Unpaid</span>
                        <span className="text-sm p-1 bg-rose-50 rounded-lg border border-rose-200">⏳</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-rose-800 mt-3">{loading ? "..." : stats.pending}</h3>
                    <p className="text-[9px] text-rose-500 mt-1 uppercase tracking-wide">Awaiting collection</p>
                </button>

                <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 shadow-sm">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Total Collected</span>
                        <span className="text-sm p-1 bg-blue-50 rounded-lg border border-blue-200">💰</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-blue-800 mt-3">₹{loading ? "..." : stats.totalCash.toLocaleString("en-IN")}</h3>
                    <p className="text-[9px] text-blue-500 mt-1 uppercase tracking-wide">Cash + UPI + Agent Paid</p>
                </div>

                {/* Clickable Agent Paid KPI */}
                <button
                    type="button"
                    onClick={() => {
                        setAgentModalTab(stats.agentDueCount > 0 ? "Due" : "All");
                        setShowAgentPaidModal(true);
                    }}
                    className="text-left bg-purple-50/60 border border-purple-200 hover:border-purple-400 hover:shadow-md rounded-2xl p-5 shadow-sm transition cursor-pointer group"
                >
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Agent Paid / Due</span>
                        <span className="text-sm p-1 bg-purple-100 rounded-lg border border-purple-200">🤝</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-purple-800 mt-3">₹{loading ? "..." : stats.agentDueAmount.toLocaleString("en-IN")}</h3>
                    <p className="text-[9px] text-purple-600 mt-1 uppercase tracking-wide flex items-center justify-between">
                        <span>{stats.agentDueCount} due • {stats.agentPaidCount} total</span>
                        <span className="font-extrabold group-hover:translate-x-0.5 transition">View list →</span>
                    </p>
                </button>
            </div>

            {/* DOWNLOAD REPORTS PANEL */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_10px_30px_rgba(0,0,0,0.01)] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Download Collection Reports</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Generate spreadsheet sheets or PDF booklets for verification.</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => exportExcel(true)}
                        disabled={loading || stats.collected === 0}
                        className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition cursor-pointer"
                    >
                        📗 Paid List (Excel)
                    </button>
                    <button
                        onClick={() => exportPDF(true)}
                        disabled={loading || stats.collected === 0}
                        className="px-3.5 py-2 bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm shadow-emerald-500/10"
                    >
                        📄 Paid List (PDF)
                    </button>
                    <button
                        onClick={() => exportExcel(false)}
                        disabled={loading || stats.pending === 0}
                        className="px-3.5 py-2 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 disabled:opacity-50 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition cursor-pointer"
                    >
                        📙 Unpaid List (Excel)
                    </button>
                    <button
                        onClick={() => exportPDF(false)}
                        disabled={loading || stats.pending === 0}
                        className="px-3.5 py-2 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm shadow-rose-500/10"
                    >
                        📄 Unpaid List (PDF)
                    </button>
                </div>
            </div>

            {/* CONTROLS & SEARCH */}
            <div className="flex flex-col xl:flex-row gap-3 justify-between items-stretch xl:items-center">
                <div className="flex flex-col sm:flex-row flex-wrap gap-2 flex-1">
                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs">
                            🔍
                        </span>
                        <input
                            placeholder="Search name, A/C, phone, or collector..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-blue-500 transition"
                        />
                    </div>

                    <select
                        value={paymentModeFilter}
                        onChange={(e) => setPaymentModeFilter(e.target.value as PaymentModeFilter)}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                        <option value="All">All Payment Modes</option>
                        <option value="Cash">💵 Cash Only</option>
                        <option value="UPI">📱 UPI Only</option>
                        <option value="AgentPaidAll">🤝 Agent Paid (All - {stats.agentPaidCount})</option>
                        <option value="AgentPaidDue">🤝 Agent Paid (Customer Due - {stats.agentDueCount})</option>
                        <option value="AgentPaidSettled">🤝 Agent Paid (Settled)</option>
                    </select>

                    <select
                        value={schemeFilter}
                        onChange={(e) => setSchemeFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                        <option value="All">All RD / Schemes</option>
                        {settings.rdTypes.map((r) => (
                            <option key={r.code} value={r.code}>
                                {r.name} ({r.code})
                            </option>
                        ))}
                    </select>

                    <select
                        value={collectorFilter}
                        onChange={(e) => setCollectorFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                        <option value="All">All Collectors</option>
                        {availableCollectors.map((c) => (
                            <option key={c} value={c}>
                                Collected by: {c}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl self-start flex-wrap">
                    {(
                        [
                            { id: "All", label: "All" },
                            { id: "Paid", label: `Paid (${stats.collected})` },
                            { id: "Pending", label: `Pending (${stats.pending})` },
                            { id: "AgentDue", label: `Customer Due (${stats.agentDueCount})` },
                        ] as const
                    ).map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setFilterTab(tab.id)}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                filterTab === tab.id
                                    ? "bg-white text-slate-900 shadow-sm"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* DESKTOP TABLE VIEW */}
            <div className="hidden md:block bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[880px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                <th className="p-4 text-left">A/C Number</th>
                                <th className="p-4 text-left">Holder & Scheme</th>
                                <th className="p-4 text-left">Denomination</th>
                                <th className="p-4 text-left">Status / Alerts</th>
                                <th className="p-4 text-left">Collection Status</th>
                                <th className="p-4 text-left">Payment Details</th>
                                <th className="p-4 text-center">Action & Reminder</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="p-10 text-center text-slate-400 font-bold">
                                        Loading collections checklist...
                                    </td>
                                </tr>
                            ) : processedAccounts.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-10 text-center text-slate-400 font-semibold">
                                        No customer records found.
                                    </td>
                                </tr>
                            ) : (
                                processedAccounts.map((account) => (
                                    <tr
                                        key={account.accountNo}
                                        className={`hover:bg-slate-50/40 transition-colors ${
                                            account.isCollected ? "bg-emerald-50/10" : ""
                                        }`}
                                    >
                                        <td className="p-4 font-mono font-bold text-slate-500">{account.accountNo}</td>

                                        <td className="p-4">
                                            <p className="font-bold text-slate-800">{account.name}</p>
                                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-100">
                                                    {account.schemeName || account.scheme}
                                                </span>
                                                {account.mobileNumber && (
                                                    <span className="text-[10px] text-slate-400 font-semibold">
                                                        📱 {account.mobileNumber}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="p-4 font-bold text-slate-800">₹{account.monthlyAmount.toLocaleString("en-IN")}</td>

                                        <td className="p-4 space-y-1">
                                            {account.status === "Completed" ? (
                                                <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md border border-slate-200">
                                                    Matured
                                                </span>
                                            ) : account.isOverdue ? (
                                                <div className="space-y-0.5">
                                                    <span className="inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 bg-rose-50 text-rose-700 rounded-md border border-rose-200">
                                                        Overdue x{account.overdueMonths}
                                                    </span>
                                                    <p className="text-[10px] text-rose-500 font-bold">
                                                        Fine: ₹{account.fine} ({account.fineRuleLabel})
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
                                                    On Track
                                                </span>
                                            )}

                                            {(account.isMaturingSoon || account.isMaturityReached) && (
                                                <div>
                                                    <span className="inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                                        🔔 {account.maturityAlertLabel}
                                                    </span>
                                                </div>
                                            )}
                                        </td>

                                        <td className="p-4">
                                            {account.isCollected && account.collectionDetails ? (
                                                <div className="space-y-1">
                                                    <span className="text-[10px] font-extrabold text-emerald-600 flex items-center gap-1.5">
                                                        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                                                        Paid / Collected
                                                    </span>
                                                    <div>{renderModeBadge(account.collectionDetails)}</div>
                                                    {account.collectionDetails.collectedBy && (
                                                        <p className="text-[10px] text-slate-500 font-bold">
                                                            By: {account.collectionDetails.collectedBy}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-[10px] font-semibold text-amber-500 flex items-center gap-1.5">
                                                    <span className="w-2.5 h-2.5 bg-amber-400 rounded-full inline-block"></span>
                                                    Awaiting payment
                                                </span>
                                            )}
                                        </td>

                                        <td className="p-4 text-slate-600 font-medium">
                                            {account.isCollected && account.collectionDetails ? (
                                                <div className="space-y-0.5">
                                                    <p className="font-bold text-slate-800">
                                                        Total: ₹{account.collectionDetails.amountReceived.toLocaleString("en-IN")} ({account.collectionDetails.monthsPaid}m)
                                                    </p>
                                                    {(account.collectionDetails.fineCollected || 0) > 0 && (
                                                        <p className="text-[10px] text-rose-600 font-bold">
                                                            Includes Fine: ₹{account.collectionDetails.fineCollected}
                                                        </p>
                                                    )}
                                                    {account.collectionDetails.fineWaived && (
                                                        <p className="text-[10px] text-emerald-600 font-bold">
                                                            Fine Waived Off
                                                            {(account.collectionDetails.waivedFine || 0) > 0
                                                                ? ` (₹${account.collectionDetails.waivedFine})`
                                                                : ""}
                                                        </p>
                                                    )}
                                                    <p className="text-[10px] text-slate-400">
                                                        Covers: {account.collectionDetails.monthsList.join(", ")}
                                                    </p>
                                                    {account.collectionDetails.remarks && (
                                                        <p className="text-[10px] text-slate-400 italic">
                                                            Note: {account.collectionDetails.remarks}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 italic">No collection recorded</span>
                                            )}
                                        </td>

                                        <td className="p-4 text-center">
                                            <div className="flex flex-col gap-1.5 items-center">
                                                {account.isCollected ? (
                                                    <>
                                                        {account.collectionDetails?.paymentMode === "Agent Paid" &&
                                                            account.collectionDetails?.customerSettled === false && (
                                                                <button
                                                                    onClick={() => handleOpenSettle(account)}
                                                                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-extrabold rounded-xl shadow-sm transition cursor-pointer"
                                                                >
                                                                    ✓ Customer Paid Back
                                                                </button>
                                                            )}
                                                        <button
                                                            onClick={() => handleResetCollection(account.accountNo)}
                                                            className="px-3 py-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-500 font-extrabold rounded-xl border border-slate-200 transition cursor-pointer"
                                                        >
                                                            Reset
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        onClick={() => handleCollectClick(account)}
                                                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl shadow-md transition cursor-pointer"
                                                    >
                                                        ✓ Collect Payment
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleWhatsAppClick(account)}
                                                    className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold rounded-xl transition cursor-pointer"
                                                    title={account.mobileNumber ? `Send WhatsApp to ${account.mobileNumber}` : "Add phone & send WhatsApp"}
                                                >
                                                    💬 {account.mobileNumber ? "WhatsApp" : "Add & WhatsApp"}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MOBILE CARD VIEW */}
            <div className="md:hidden space-y-4">
                {loading ? (
                    <div className="bg-white border border-slate-100 rounded-2xl p-10 text-center text-slate-400 font-bold">
                        Loading collections checklist...
                    </div>
                ) : processedAccounts.length === 0 ? (
                    <div className="bg-white border border-slate-100 rounded-2xl p-10 text-center text-slate-400 font-semibold">
                        No customer records found.
                    </div>
                ) : (
                    processedAccounts.map((account) => (
                        <div
                            key={account.accountNo}
                            className={`bg-white border rounded-2xl p-4 shadow-sm space-y-3 transition-all duration-200 ${
                                account.isCollected ? "bg-emerald-50/10 border-emerald-200" : "border-slate-100"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="font-mono font-bold text-slate-500 text-xs">{account.accountNo}</span>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-100">
                                        {account.schemeName || account.scheme}
                                    </span>
                                    {account.status === "Completed" ? (
                                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md border border-slate-200">
                                            Matured
                                        </span>
                                    ) : account.isOverdue ? (
                                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 bg-rose-50 text-rose-700 rounded-md border border-rose-200">
                                            Overdue x{account.overdueMonths}
                                        </span>
                                    ) : (
                                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
                                            On Track
                                        </span>
                                    )}
                                    {(account.isMaturingSoon || account.isMaturityReached) && (
                                        <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                            🔔 {account.maturityAlertLabel}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-between items-baseline gap-2">
                                <h4 className="font-bold text-slate-800 text-sm truncate">{account.name}</h4>
                                <span className="font-bold text-slate-900 text-sm shrink-0">₹{account.monthlyAmount.toLocaleString("en-IN")}</span>
                            </div>

                            <div className="space-y-1.5 pt-2.5 border-t border-slate-100 text-[11px]">
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-medium">Collection Status:</span>
                                    {account.isCollected ? (
                                        <span className="font-extrabold text-emerald-600 flex items-center gap-1.5">
                                            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                                            Paid
                                        </span>
                                    ) : (
                                        <span className="font-semibold text-amber-500 flex items-center gap-1.5">
                                            <span className="w-2.5 h-2.5 bg-amber-400 rounded-full inline-block"></span>
                                            Awaiting payment
                                        </span>
                                    )}
                                </div>

                                {!account.isCollected && account.isOverdue && (
                                    <div className="flex justify-between text-rose-600 font-bold bg-rose-50/50 p-2 rounded-lg mt-1 border border-rose-100">
                                        <span>Est. Fine ({account.fineRuleLabel}):</span>
                                        <span>₹{account.fine}</span>
                                    </div>
                                )}

                                {account.isCollected && account.collectionDetails && (
                                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px] space-y-1.5 mt-1">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-medium">Received:</span>
                                            <span className="font-bold text-slate-800">
                                                ₹{account.collectionDetails.amountReceived.toLocaleString("en-IN")} ({account.collectionDetails.monthsPaid}m)
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5 items-center justify-between">
                                            {renderModeBadge(account.collectionDetails)}
                                            {account.collectionDetails.collectedBy && (
                                                <span className="font-bold text-slate-600">
                                                    By: {account.collectionDetails.collectedBy}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-slate-500 font-medium leading-normal">
                                            Covers: {account.collectionDetails.monthsList.join(", ")}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 space-y-2">
                                {account.isCollected ? (
                                    <>
                                        {account.collectionDetails?.paymentMode === "Agent Paid" &&
                                            account.collectionDetails?.customerSettled === false && (
                                                <button
                                                    onClick={() => handleOpenSettle(account)}
                                                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold rounded-xl shadow-sm transition cursor-pointer"
                                                >
                                                    ✓ Customer Paid Back
                                                </button>
                                            )}
                                        <button
                                            onClick={() => handleResetCollection(account.accountNo)}
                                            className="w-full py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-500 text-xs font-extrabold rounded-xl border border-slate-200 transition cursor-pointer"
                                        >
                                            Reset Collection
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => handleCollectClick(account)}
                                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow-md transition cursor-pointer"
                                    >
                                        ✓ Collect Payment
                                    </button>
                                )}

                                <button
                                    onClick={() => handleWhatsAppClick(account)}
                                    className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-extrabold rounded-xl transition cursor-pointer"
                                >
                                    💬 {account.mobileNumber ? "Send WhatsApp Reminder" : "Add Phone & Send WhatsApp"}
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* AGENT PAID CUSTOMERS LIST MODAL (FROM KPI CLICK) */}
            <AnimatePresence>
                {showAgentPaidModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[88vh] flex flex-col"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="text-base font-extrabold text-slate-900">
                                        Agent Paid Transactions ({currentCycleDisplay})
                                    </h3>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        Accounts where you paid on the customer&apos;s behalf. Track pending reimbursements or mark settled.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowAgentPaidModal(false)}
                                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold cursor-pointer shrink-0"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex bg-slate-100 p-1 rounded-xl text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setAgentModalTab("Due")}
                                        className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${
                                            agentModalTab === "Due" ? "bg-white text-purple-700 shadow-sm" : "text-slate-500"
                                        }`}
                                    >
                                        Due from Customer ({stats.agentDueCount})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAgentModalTab("All")}
                                        className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${
                                            agentModalTab === "All" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                                        }`}
                                    >
                                        All Agent Paid ({stats.agentPaidCount})
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setFilterTab("All");
                                        setPaymentModeFilter(agentModalTab === "Due" ? "AgentPaidDue" : "AgentPaidAll");
                                        setShowAgentPaidModal(false);
                                    }}
                                    className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-[11px] font-bold cursor-pointer"
                                >
                                    Filter Main Table →
                                </button>
                            </div>

                            <div className="overflow-y-auto flex-1 divide-y divide-slate-100 border border-slate-100 rounded-2xl">
                                {modalAgentPaidList.length === 0 ? (
                                    <div className="p-8 text-center text-xs text-slate-400 font-semibold">
                                        No Agent Paid transactions in this view.
                                    </div>
                                ) : (
                                    modalAgentPaidList.map((acc) => {
                                        const c = acc.collectionDetails!;
                                        const isDue = c.customerSettled === false;
                                        return (
                                            <div key={acc.accountNo} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50">
                                                <div className="space-y-1 text-xs">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-extrabold text-slate-900">{acc.name}</span>
                                                        <span className="font-mono text-[11px] text-slate-500">#{acc.accountNo}</span>
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700">
                                                            {acc.schemeName}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-600">
                                                        Amount: <strong>₹{c.amountReceived.toLocaleString("en-IN")}</strong> ({c.monthsPaid}m: {c.monthsList.join(", ")})
                                                        {c.collectedBy ? ` • By: ${c.collectedBy}` : ""}
                                                    </p>
                                                    <div>{renderModeBadge(c)}</div>
                                                </div>

                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleWhatsAppClick(acc)}
                                                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[11px] font-bold cursor-pointer"
                                                    >
                                                        💬 Remind
                                                    </button>
                                                    {isDue && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenSettle(acc)}
                                                            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-[11px] font-bold cursor-pointer"
                                                        >
                                                            ✓ Paid Back
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* COLLECT PAYMENT MODAL */}
            <AnimatePresence>
                {collectingAccount && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-6 max-w-md w-full relative shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
                        >
                            <button
                                onClick={() => setCollectingAccount(null)}
                                className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                            >
                                ✕
                            </button>

                            <div className="mb-4">
                                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Record Collection</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                    Record installment payment, payment mode, collector, and fine adjustments.
                                </p>
                            </div>

                            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1.5 mb-4 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium">Customer:</span>
                                    <span className="font-bold text-slate-800">{collectingAccount.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium">A/C Number:</span>
                                    <span className="font-bold text-slate-800 font-mono">{collectingAccount.accountNo}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium">RD / Scheme Type:</span>
                                    <span className="font-bold text-sky-700">
                                        {collectingAccount.schemeName} ({collectingAccount.fineRuleLabel})
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium">Monthly Installment:</span>
                                    <span className="font-bold text-slate-800">₹{collectingAccount.monthlyAmount.toLocaleString("en-IN")}</span>
                                </div>
                                {collectingAccount.isOverdue && (
                                    <div className="flex justify-between pt-1 text-rose-600 font-bold border-t border-slate-200/50">
                                        <span>Overdue Installments:</span>
                                        <span>{collectingAccount.overdueMonths} Month(s) (Calc. Fine: ₹{collectingAccount.fine})</span>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Select Installment Period
                                    </label>
                                    <select
                                        value={monthsToPay}
                                        onChange={(e) => {
                                            const nextMonths = parseInt(e.target.value);
                                            setMonthsToPay(nextMonths);
                                            if (!useCustomAmount) {
                                                setCustomAmountInput(String(collectingAccount.monthlyAmount * nextMonths));
                                            }
                                        }}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl outline-none focus:border-blue-500"
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                                            <option key={m} value={m}>
                                                {m} Month{m > 1 ? "s" : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Flexible / Custom Deposit Amount (Enabled by default for Sukanya Yojana) */}
                                <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-3.5 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[10px] font-extrabold text-sky-800 uppercase tracking-widest">
                                            Deposit Amount (₹)
                                        </label>
                                        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={useCustomAmount}
                                                onChange={(e) => {
                                                    const checked = e.target.checked;
                                                    setUseCustomAmount(checked);
                                                    if (checked) {
                                                        setCustomAmountInput(
                                                            String(collectingAccount.monthlyAmount * monthsToPay)
                                                        );
                                                    }
                                                }}
                                                className="rounded accent-sky-600"
                                            />
                                            Custom Amount
                                        </label>
                                    </div>
                                    {useCustomAmount ? (
                                        <input
                                            type="number"
                                            min={0}
                                            value={customAmountInput}
                                            onChange={(e) => setCustomAmountInput(e.target.value)}
                                            placeholder="Enter any deposit amount"
                                            className="w-full px-3 py-2 bg-white border border-sky-200 text-xs font-extrabold text-slate-800 rounded-xl outline-none focus:border-sky-500"
                                        />
                                    ) : (
                                        <p className="text-xs font-bold text-slate-700">
                                            ₹{(collectingAccount.monthlyAmount * monthsToPay).toLocaleString("en-IN")}{" "}
                                            <span className="text-[10px] text-slate-400 font-medium">
                                                ({monthsToPay} × ₹{collectingAccount.monthlyAmount.toLocaleString("en-IN")})
                                            </span>
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Payment Mode
                                    </label>
                                    <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
                                        {(
                                            [
                                                { id: "Cash", label: "💵 Cash" },
                                                { id: "UPI", label: "📱 UPI" },
                                                { id: "Agent Paid", label: "🤝 Agent Paid" },
                                            ] as const
                                        ).map((m) => (
                                            <button
                                                key={m.id}
                                                type="button"
                                                onClick={() => setPaymentMode(m.id)}
                                                className={`py-2 px-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                                                    paymentMode === m.id
                                                        ? "bg-white text-slate-900 shadow-sm"
                                                        : "text-slate-500 hover:text-slate-800"
                                                }`}
                                            >
                                                {m.label}
                                            </button>
                                        ))}
                                    </div>
                                    {paymentMode === "Agent Paid" && (
                                        <p className="text-[10px] text-purple-700 font-semibold bg-purple-50 border border-purple-100 rounded-xl p-2 mt-2">
                                            Paid by you on behalf of the customer. Tracked as &quot;Due from Customer&quot; until they pay you back.
                                        </p>
                                    )}
                                </div>

                                {paymentMode === "UPI" && (
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                            UPI Account Received In
                                        </label>
                                        <select
                                            value={upiAccount}
                                            onChange={(e) => setUpiAccount(e.target.value)}
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl outline-none focus:border-blue-500"
                                        >
                                            {settings.upiAccounts.map((acc) => (
                                                <option key={acc} value={acc}>
                                                    {acc}
                                                </option>
                                            ))}
                                            <option value="__custom__">+ Other UPI Account...</option>
                                        </select>
                                        {upiAccount === "__custom__" && (
                                            <input
                                                type="text"
                                                placeholder="Enter UPI account / ID name"
                                                value={customUpiAccount}
                                                onChange={(e) => setCustomUpiAccount(e.target.value)}
                                                className="w-full px-3 py-2 bg-white border border-slate-200 text-xs rounded-xl outline-none focus:border-blue-500"
                                            />
                                        )}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                        Collected By
                                    </label>
                                    <select
                                        value={collectedBy}
                                        onChange={(e) => setCollectedBy(e.target.value)}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl outline-none focus:border-blue-500"
                                    >
                                        {settings.collectors.map((name) => (
                                            <option key={name} value={name}>
                                                {name}
                                            </option>
                                        ))}
                                        <option value="__custom__">+ Other Person...</option>
                                    </select>
                                    {collectedBy === "__custom__" && (
                                        <input
                                            type="text"
                                            placeholder="Enter collector name"
                                            value={customCollector}
                                            onChange={(e) => setCustomCollector(e.target.value)}
                                            className="w-full px-3 py-2 bg-white border border-slate-200 text-xs rounded-xl outline-none focus:border-blue-500"
                                        />
                                    )}
                                </div>

                                <div className="bg-rose-50/40 border border-rose-100 rounded-2xl p-3.5 space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[10px] font-extrabold text-rose-700 uppercase tracking-widest">
                                            Late Fine (₹)
                                        </label>
                                        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={fineWaived}
                                                onChange={(e) => {
                                                    const checked = e.target.checked;
                                                    setFineWaived(checked);
                                                    if (!checked) {
                                                        setFineAmountInput(String(collectingAccount.fine || 0));
                                                    }
                                                }}
                                                className="rounded accent-emerald-600"
                                            />
                                            Waive Off Fine
                                        </label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            min={0}
                                            disabled={fineWaived}
                                            value={fineWaived ? "0" : fineAmountInput}
                                            onChange={(e) => setFineAmountInput(e.target.value)}
                                            className="w-full px-3 py-2 bg-white border border-rose-200 text-xs font-bold text-slate-800 rounded-xl outline-none focus:border-rose-400 disabled:opacity-50"
                                        />
                                        {collectingAccount.fine > 0 && !fineWaived && (
                                            <button
                                                type="button"
                                                onClick={() => setFineAmountInput(String(collectingAccount.fine))}
                                                className="px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-slate-50 shrink-0 cursor-pointer"
                                            >
                                                Reset ₹{collectingAccount.fine}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                        Note / Reference (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. UTR / Paid by self for now"
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3">
                                    <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl">
                                        <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Total Received</p>
                                        <p className="text-base font-black text-emerald-800 mt-0.5">
                                            ₹{(resolvedPrincipalAmount + resolvedFineCollected).toLocaleString("en-IN")}
                                        </p>
                                        <p className="text-[9px] text-emerald-700 font-semibold mt-0.5">
                                            Dep: ₹{resolvedPrincipalAmount.toLocaleString("en-IN")}
                                            {fineWaived
                                                ? " • Fine Waived"
                                                : resolvedFineCollected > 0
                                                ? ` + Fine ₹${resolvedFineCollected}`
                                                : ""}
                                        </p>
                                    </div>
                                    <div className="bg-blue-50 border border-blue-100 p-3 rounded-2xl">
                                        <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest font-sans">Next Due Date</p>
                                        <p className="text-xs font-black text-blue-800 mt-1 uppercase">
                                            {coveredMonthsPreview[coveredMonthsPreview.length - 1] || "Matured"}
                                        </p>
                                    </div>
                                </div>

                                {coveredMonthsPreview.length > 0 && (
                                    <div>
                                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">List of paid months:</span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {coveredMonthsPreview.map((month) => (
                                                <span key={month} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold border border-slate-200">
                                                    {month}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setCollectingAccount(null)}
                                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold rounded-xl transition cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSaveCollection}
                                        disabled={saving}
                                        className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                                    >
                                        {saving ? "Saving..." : "✓ Confirm Collection"}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* SETTLE AGENT-PAID REIMBURSEMENT MODAL */}
            <AnimatePresence>
                {settlingAccount && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-6 max-w-sm w-full relative shadow-2xl space-y-4"
                        >
                            <div>
                                <h3 className="text-base font-extrabold text-slate-900">Customer Paid Back</h3>
                                <p className="text-xs text-slate-500 mt-1">
                                    Confirm how <strong>{settlingAccount.name}</strong> reimbursed{" "}
                                    <strong>₹{(settlingAccount.collectionDetails?.amountReceived || 0).toLocaleString("en-IN")}</strong>.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                                {(["Cash", "UPI"] as const).map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setSettledMode(m)}
                                        className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                                            settledMode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                                        }`}
                                    >
                                        {m === "Cash" ? "💵 Cash" : "📱 UPI"}
                                    </button>
                                ))}
                            </div>

                            {settledMode === "UPI" && (
                                <select
                                    value={settledUpiAccount}
                                    onChange={(e) => setSettledUpiAccount(e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl outline-none"
                                >
                                    {settings.upiAccounts.map((acc) => (
                                        <option key={acc} value={acc}>
                                            {acc}
                                        </option>
                                    ))}
                                </select>
                            )}

                            <div className="flex gap-2 justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSettlingAccount(null)}
                                    className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmSettle}
                                    disabled={settling}
                                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    {settling ? "Saving..." : "Mark Settled"}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* QUICK ADD PHONE + WHATSAPP MODAL */}
            <AnimatePresence>
                {whatsappTarget && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4"
                        >
                            <div>
                                <h3 className="text-base font-extrabold text-slate-900">Add Customer WhatsApp Number</h3>
                                <p className="text-xs text-slate-500 mt-1">
                                    Save the phone number for <strong>{whatsappTarget.name}</strong> (#{whatsappTarget.accountNo}) and open WhatsApp with the reminder.
                                </p>
                            </div>

                            <input
                                type="text"
                                placeholder="Enter 10-digit WhatsApp number"
                                value={whatsappPhoneInput}
                                onChange={(e) => setWhatsappPhoneInput(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 text-xs font-bold rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                            />

                            <div className="flex gap-2 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setWhatsappTarget(null)}
                                    className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSavePhoneAndOpenWhatsApp}
                                    disabled={savingPhone}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
                                >
                                    {savingPhone ? "Saving..." : "Save & Open WhatsApp"}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
