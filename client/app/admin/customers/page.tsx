"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";
import { useSettings, formatWhatsAppUrl } from "@/lib/settings";
import { motion, AnimatePresence } from "framer-motion";

type Customer = {
    _id: string;
    name: string;
    phone: string;
    mobileNumber?: string;
    scheme?: string;
    monthlyAmount?: number;
    paidMonths: number;
    durationMonths: number;
    totalAmount: number;
    startDate?: string | null;
    dueDate?: string | null;
    maturityDate?: string | null;
    status: string;
    notes?: string;
    daysToMaturity?: number | null;
    isMaturingSoon?: boolean;
    isMaturityReached?: boolean;
    maturityAlertLabel?: string;
};

type SortKey = "name" | "phone" | "paidMonths" | "totalAmount";
type SortOrder = "asc" | "desc";

function addMonthsIso(startIso: string, months: number): string {
    if (!startIso || !months) return "";
    const d = new Date(startIso);
    if (Number.isNaN(d.getTime())) return "";
    const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
    const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    target.setUTCDate(Math.min(d.getUTCDate(), lastDay));
    return target.toISOString().split("T")[0];
}

export default function CustomersPage() {
    const { settings } = useSettings();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<"All" | "Running" | "Completed" | "MaturingSoon">("All");
    const [schemeFilter, setSchemeFilter] = useState<string>("All");

    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const router = useRouter();

    // Add Customer Modal (New or Existing/Old Customer)
    const [showAddModal, setShowAddModal] = useState(false);
    const [customerType, setCustomerType] = useState<"new" | "old">("new");
    const [newName, setNewName] = useState("");
    const [newPhone, setNewPhone] = useState("");
    const [newMobileNumber, setNewMobileNumber] = useState("");
    const [newScheme, setNewScheme] = useState(settings.rdTypes[0]?.code || "RD");
    const [newMonthlyAmount, setNewMonthlyAmount] = useState("1000");
    const [newPaidMonths, setNewPaidMonths] = useState("0");
    const [newDurationMonths, setNewDurationMonths] = useState("60");
    const [newTotalAmount, setNewTotalAmount] = useState("0");
    const [totalAmountManual, setTotalAmountManual] = useState(false);
    const [newStartDate, setNewStartDate] = useState("");
    const [newMaturityDate, setNewMaturityDate] = useState("");
    const [maturityManual, setMaturityManual] = useState(false);
    const [newDueDate, setNewDueDate] = useState("");
    const [newStatus, setNewStatus] = useState<"Running" | "Completed">("Running");
    const [newNotes, setNewNotes] = useState("");
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState("");

    const fetchCustomers = () => {
        const token = localStorage.getItem("adminToken");
        setLoading(true);
        fetch(apiUrl("/api/customers"), {
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${token || ""}`,
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch customers");
                return res.json();
            })
            .then((data) => {
                setCustomers(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                setError("Unable to load customer data. Please verify the backend is running.");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        let active = true;
        const token = localStorage.getItem("adminToken");
        fetch(apiUrl("/api/customers"), {
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${token || ""}`,
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch customers");
                return res.json();
            })
            .then((data) => {
                if (active) setCustomers(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                if (active) setError("Unable to load customer data. Please verify the backend is running.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortOrder("asc");
        }
    };

    const getSchemeName = (code?: string) => {
        const target = String(code || "RD").toUpperCase();
        return settings.rdTypes.find((r) => r.code.toUpperCase() === target)?.name || target;
    };

    const getFineRuleLabel = (code?: string) => {
        const target = String(code || "RD").toUpperCase();
        const cfg = settings.rdTypes.find((r) => r.code.toUpperCase() === target);
        if (!cfg) return "1%/mo";
        if (cfg.fineType === "fixed" && cfg.fineValue > 0) return `₹${cfg.fineValue}/mo`;
        if (cfg.fineType === "percentage" && cfg.fineValue > 0) return `${cfg.fineValue}%/mo`;
        return "No fine";
    };

    const openAddModal = () => {
        const defaultType = settings.rdTypes[0];
        const todayStr = new Date().toISOString().split("T")[0];
        const dur = defaultType?.defaultDurationMonths || 60;
        setCustomerType("new");
        setNewName("");
        setNewPhone("");
        setNewMobileNumber("");
        setNewScheme(defaultType?.code || "RD");
        setNewMonthlyAmount("1000");
        setNewPaidMonths("0");
        setNewDurationMonths(String(dur));
        setNewTotalAmount("0");
        setTotalAmountManual(false);
        setNewStartDate(todayStr);
        setNewMaturityDate(addMonthsIso(todayStr, dur));
        setMaturityManual(false);
        setNewDueDate(todayStr);
        setNewStatus("Running");
        setNewNotes("");
        setCreateError("");
        setShowAddModal(true);
    };

    const handleSchemeChangeInModal = (code: string) => {
        setNewScheme(code);
        const cfg = settings.rdTypes.find((r) => r.code.toUpperCase() === code.toUpperCase());
        const dur = cfg?.defaultDurationMonths || 60;
        setNewDurationMonths(String(dur));
        if (!maturityManual && newStartDate) {
            setNewMaturityDate(addMonthsIso(newStartDate, dur));
        }
    };

    const handleMonthlyOrPaidChange = (nextMonthly: string, nextPaid: string) => {
        setNewMonthlyAmount(nextMonthly);
        setNewPaidMonths(nextPaid);
        if (!totalAmountManual) {
            const calc = (Number(nextMonthly) || 0) * (Number(nextPaid) || 0);
            setNewTotalAmount(String(calc));
        }
    };

    const handleStartOrDurationChange = (nextStart: string, nextDur: string) => {
        setNewStartDate(nextStart);
        setNewDurationMonths(nextDur);
        if (!maturityManual && nextStart) {
            setNewMaturityDate(addMonthsIso(nextStart, Number(nextDur) || 60));
        }
    };

    const handleCreateCustomer = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateError("");

        if (!newName.trim() || !newPhone.trim()) {
            setCreateError("Customer name and account number are required.");
            return;
        }

        setCreating(true);
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/admin/control/create"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`,
                },
                body: JSON.stringify({
                    name: newName.trim(),
                    phone: newPhone.trim(),
                    mobileNumber: newMobileNumber.trim(),
                    scheme: newScheme,
                    monthlyAmount: Number(newMonthlyAmount) || 0,
                    paidMonths: Number(newPaidMonths) || 0,
                    durationMonths: Number(newDurationMonths) || 60,
                    totalAmount: Number(newTotalAmount) || 0,
                    startDate: newStartDate ? new Date(newStartDate).toISOString() : null,
                    maturityDate: newMaturityDate ? new Date(newMaturityDate).toISOString() : null,
                    dueDate: newDueDate ? new Date(newDueDate).toISOString() : null,
                    status: newStatus,
                    notes: newNotes.trim(),
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setCreateError(data.error || "Failed to create customer account.");
                return;
            }
            setShowAddModal(false);
            fetchCustomers();
        } catch {
            setCreateError("Server connection error.");
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteCustomer = async (customer: Customer) => {
        if (!confirm(`Delete customer "${customer.name}" (A/C: ${customer.phone})? This will also remove their collection records and cannot be undone.`)) {
            return;
        }
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(`/api/admin/control/customer/${customer._id}`), {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token || ""}`,
                },
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || "Failed to delete customer account.");
                return;
            }
            setCustomers((prev) => prev.filter((c) => c._id !== customer._id));
        } catch {
            alert("Error connecting to server.");
        }
    };

    const maturingSoonCount = useMemo(
        () => customers.filter((c) => c.isMaturingSoon || c.isMaturityReached).length,
        [customers]
    );

    const processedCustomers = useMemo(() => {
        let list = [...customers];

        if (statusFilter === "MaturingSoon") {
            list = list.filter((c) => c.isMaturingSoon || c.isMaturityReached);
        } else if (statusFilter !== "All") {
            list = list.filter((c) => c.status === statusFilter);
        }

        if (schemeFilter !== "All") {
            list = list.filter((c) => (c.scheme || "RD").toUpperCase() === schemeFilter.toUpperCase());
        }

        const term = search.trim().toLowerCase();
        if (term) {
            list = list.filter(
                (c) =>
                    c.name?.toLowerCase().includes(term) ||
                    c.phone?.includes(term) ||
                    (c.mobileNumber || "").includes(term)
            );
        }

        list.sort((a, b) => {
            const valA = a[sortKey];
            const valB = b[sortKey];

            if (typeof valA === "string" && typeof valB === "string") {
                return sortOrder === "asc"
                    ? valA.localeCompare(valB)
                    : valB.localeCompare(valA);
            } else {
                const numA = Number(valA || 0);
                const numB = Number(valB || 0);
                return sortOrder === "asc" ? numA - numB : numB - numA;
            }
        });

        return list;
    }, [customers, search, statusFilter, schemeFilter, sortKey, sortOrder]);

    const totalPages = Math.ceil(processedCustomers.length / itemsPerPage) || 1;
    const paginatedCustomers = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return processedCustomers.slice(start, start + itemsPerPage);
    }, [processedCustomers, currentPage]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        Customer Portfolios
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Add new or existing customers with RD type, tenure dates, saved balances, WhatsApp numbers, and track maturity alerts.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl shadow-sm transition cursor-pointer self-start sm:self-auto"
                >
                    + Add Account
                </button>
            </div>

            {maturingSoonCount > 0 && (
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs font-bold text-amber-800">
                        <span className="text-base">🔔</span>
                        <span>
                            Maturity Alert: <strong>{maturingSoonCount}</strong> customer account(s) are maturing within 2 months (or have reached maturity).
                        </span>
                    </div>
                    <button
                        onClick={() => {
                            setStatusFilter("MaturingSoon");
                            setCurrentPage(1);
                        }}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-extrabold rounded-xl cursor-pointer self-start sm:self-auto"
                    >
                        View Maturing Accounts
                    </button>
                </div>
            )}

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700"
                >
                    {error}
                </motion.div>
            )}

            {/* CONTROLS */}
            <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
                <div className="flex flex-col sm:flex-row gap-2 flex-1">
                    <div className="relative flex-1 max-w-md">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">
                            🔍
                        </span>
                        <input
                            placeholder="Search name, A/C number, or phone..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-slate-400"
                        />
                    </div>

                    <select
                        value={schemeFilter}
                        onChange={(e) => {
                            setSchemeFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                        <option value="All">All RD / Schemes</option>
                        {settings.rdTypes.map((r) => (
                            <option key={r.code} value={r.code}>
                                {r.name} ({r.code})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl self-start flex-wrap">
                    {(
                        [
                            { id: "All", label: "All" },
                            { id: "Running", label: "Running" },
                            { id: "Completed", label: "Completed" },
                            { id: "MaturingSoon", label: `Maturing Soon (${maturingSoonCount})` },
                        ] as const
                    ).map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setStatusFilter(tab.id);
                                setCurrentPage(1);
                            }}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                statusFilter === tab.id
                                    ? "bg-white text-slate-900 shadow-sm"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* LEDGER TABLE */}
            <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.01)]">
                <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[860px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                <th className="p-4 text-left">
                                    <button onClick={() => handleSort("name")} className="flex items-center gap-1 hover:text-slate-800 font-bold">
                                        Holder & WhatsApp {sortKey === "name" && (sortOrder === "asc" ? "▲" : "▼")}
                                    </button>
                                </th>
                                <th className="p-4 text-left">
                                    <button onClick={() => handleSort("phone")} className="flex items-center gap-1 hover:text-slate-800 font-bold">
                                        Account Number {sortKey === "phone" && (sortOrder === "asc" ? "▲" : "▼")}
                                    </button>
                                </th>
                                <th className="p-4 text-left">RD / Scheme</th>
                                <th className="p-4 text-left">
                                    <button onClick={() => handleSort("paidMonths")} className="flex items-center gap-1 hover:text-slate-800 font-bold">
                                        Tenure Progress {sortKey === "paidMonths" && (sortOrder === "asc" ? "▲" : "▼")}
                                    </button>
                                </th>
                                <th className="p-4 text-left">Maturity Date</th>
                                <th className="p-4 text-left">
                                    <button onClick={() => handleSort("totalAmount")} className="flex items-center gap-1 hover:text-slate-800 font-bold">
                                        Total Saved {sortKey === "totalAmount" && (sortOrder === "asc" ? "▲" : "▼")}
                                    </button>
                                </th>
                                <th className="p-4 text-left">Status</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="p-10 text-center text-slate-400 font-semibold">
                                        <div className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Retrieving ledger rows...
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="p-10 text-center text-slate-400 font-semibold">
                                        No customer records found matching parameters.
                                    </td>
                                </tr>
                            ) : (
                                paginatedCustomers.map((customer) => (
                                    <tr key={customer.phone} className="hover:bg-slate-50/50 transition">
                                        <td className="p-4">
                                            <p className="font-bold text-slate-800">{customer.name}</p>
                                            {customer.mobileNumber ? (
                                                <a
                                                    href={formatWhatsAppUrl(customer.mobileNumber)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-[10px] text-emerald-600 font-bold hover:underline mt-0.5 inline-block"
                                                >
                                                    💬 {customer.mobileNumber}
                                                </a>
                                            ) : (
                                                <span className="text-[10px] text-slate-400">No phone added</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-slate-500 font-medium font-mono">{customer.phone}</td>
                                        <td className="p-4">
                                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-100">
                                                {getSchemeName(customer.scheme)}
                                            </span>
                                            <p className="text-[9px] text-slate-400 mt-0.5">
                                                Fine: {getFineRuleLabel(customer.scheme)}
                                            </p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-slate-800 font-semibold">
                                                {customer.paidMonths} / {customer.durationMonths} mo
                                            </p>
                                            <p className="text-[10px] text-slate-400">
                                                {Math.max(customer.durationMonths - customer.paidMonths, 0)} mo left
                                            </p>
                                        </td>
                                        <td className="p-4 text-slate-500">
                                            <p>
                                                {customer.maturityDate
                                                    ? new Date(customer.maturityDate).toLocaleDateString("en-IN", { dateStyle: "medium" })
                                                    : "-"}
                                            </p>
                                            {(customer.isMaturingSoon || customer.isMaturityReached) && (
                                                <span className="inline-block mt-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                                    🔔 {customer.maturityAlertLabel}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 font-extrabold text-slate-850">₹{customer.totalAmount.toLocaleString("en-IN")}</td>
                                        <td className="p-4">
                                            <span
                                                className={`text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                                                    customer.status === "Completed"
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                        : "bg-blue-50 text-blue-700 border-blue-200"
                                                }`}
                                            >
                                                {customer.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <button
                                                    onClick={() => router.push(`/admin/customers/detail?phone=${encodeURIComponent(customer.phone)}`)}
                                                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg border border-slate-200 transition cursor-pointer"
                                                >
                                                    Details / Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCustomer(customer)}
                                                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg border border-rose-200 transition cursor-pointer"
                                                    title="Delete customer account"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION TOOLBAR */}
                {!loading && processedCustomers.length > itemsPerPage && (
                    <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                            Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, processedCustomers.length)} of {processedCustomers.length} records
                        </span>

                        <div className="flex gap-1.5">
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 disabled:opacity-50 text-[10px] font-bold uppercase transition hover:bg-slate-50 cursor-pointer"
                            >
                                Previous
                            </button>
                            <span className="px-3 py-1.5 text-[10px] font-extrabold text-slate-700 uppercase tracking-widest bg-white border border-slate-200 rounded-lg">
                                Page {currentPage} / {totalPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 disabled:opacity-50 text-[10px] font-bold uppercase transition hover:bg-slate-50 cursor-pointer"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ADD ACCOUNT MODAL (NEW OR EXISTING/OLD CUSTOMER) */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold text-slate-900">Add Customer Account</h3>
                                    <p className="text-[10px] text-slate-400">Syncs immediately across Customers, Collections, and Customer Portal.</p>
                                </div>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* New vs Existing/Old Customer Toggle */}
                            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCustomerType("new");
                                        setNewPaidMonths("0");
                                        if (!totalAmountManual) setNewTotalAmount("0");
                                    }}
                                    className={`py-2 rounded-lg font-extrabold transition cursor-pointer ${
                                        customerType === "new" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                                    }`}
                                >
                                    🆕 New Customer
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCustomerType("old")}
                                    className={`py-2 rounded-lg font-extrabold transition cursor-pointer ${
                                        customerType === "old" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                                    }`}
                                >
                                    📂 Existing / Old Customer
                                </button>
                            </div>

                            {createError && (
                                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-600">
                                    {createError}
                                </div>
                            )}

                            <form onSubmit={handleCreateCustomer} className="space-y-3 text-xs">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Holder Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={newName}
                                            onChange={(e) => setNewName(e.target.value)}
                                            placeholder="Customer full name"
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            HPO Account Number *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={newPhone}
                                            onChange={(e) => setNewPhone(e.target.value)}
                                            placeholder="e.g. 20001234567"
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-mono outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            WhatsApp / Mobile Number
                                        </label>
                                        <input
                                            type="text"
                                            value={newMobileNumber}
                                            onChange={(e) => setNewMobileNumber(e.target.value)}
                                            placeholder="10-digit mobile for reminders"
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            RD / Scheme Type ({getFineRuleLabel(newScheme)})
                                        </label>
                                        <select
                                            value={newScheme}
                                            onChange={(e) => handleSchemeChangeInModal(e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold outline-none focus:bg-white focus:border-blue-500"
                                        >
                                            {settings.rdTypes.map((r) => (
                                                <option key={r.code} value={r.code}>
                                                    {r.name} ({r.code})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Monthly ₹
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={newMonthlyAmount}
                                            onChange={(e) => handleMonthlyOrPaidChange(e.target.value, newPaidMonths)}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Paid Months
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={newPaidMonths}
                                            onChange={(e) => handleMonthlyOrPaidChange(newMonthlyAmount, e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Tenure (Mo)
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={newDurationMonths}
                                            onChange={(e) => handleStartOrDurationChange(newStartDate, e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Total Saved ₹
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={newTotalAmount}
                                            onChange={(e) => {
                                                setTotalAmountManual(true);
                                                setNewTotalAmount(e.target.value);
                                            }}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Tenure Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={newStartDate}
                                            onChange={(e) => handleStartOrDurationChange(e.target.value, newDurationMonths)}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Tenure End / Maturity
                                        </label>
                                        <input
                                            type="date"
                                            value={newMaturityDate}
                                            onChange={(e) => {
                                                setMaturityManual(true);
                                                setNewMaturityDate(e.target.value);
                                            }}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Next Due Date
                                        </label>
                                        <input
                                            type="date"
                                            value={newDueDate}
                                            onChange={(e) => setNewDueDate(e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Account Status
                                        </label>
                                        <select
                                            value={newStatus}
                                            onChange={(e) => setNewStatus(e.target.value as "Running" | "Completed")}
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold outline-none focus:bg-white focus:border-blue-500"
                                        >
                                            <option value="Running">Running</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-600 mb-1 uppercase tracking-wider text-[10px]">
                                            Notes / Extra Details
                                        </label>
                                        <input
                                            type="text"
                                            value={newNotes}
                                            onChange={(e) => setNewNotes(e.target.value)}
                                            placeholder="Address, nominee, old ledger note..."
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-xl cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={creating}
                                        className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                                    >
                                        {creating ? "Saving..." : "Save & Sync Account"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
