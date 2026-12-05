"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiUrl } from "@/lib/api";
import { useSettings, formatWhatsAppUrl } from "@/lib/settings";
import { motion, AnimatePresence } from "framer-motion";

type Customer = {
    _id: string;
    name: string;
    phone: string;
    mobileNumber?: string;
    paidMonths: number;
    monthlyAmount: number;
    durationMonths: number;
    totalAmount: number;
    startDate?: string | null;
    dueDate?: string | null;
    maturityDate?: string | null;
    status: string;
    scheme: string;
    notes?: string;
    daysToMaturity?: number | null;
    isMaturingSoon?: boolean;
    isMaturityReached?: boolean;
    maturityAlertLabel?: string;
};

function toDateInput(value?: string | null): string {
    if (!value) return "";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString().split("T")[0];
}

function CustomerDetailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { settings } = useSettings();
    const phone = searchParams.get("phone") || "";

    const [user, setUser] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editMobileNumber, setEditMobileNumber] = useState("");
    const [editPaidMonths, setEditPaidMonths] = useState(0);
    const [editDurationMonths, setEditDurationMonths] = useState(60);
    const [editMonthlyAmount, setEditMonthlyAmount] = useState(0);
    const [editTotalAmount, setEditTotalAmount] = useState(0);
    const [editStartDate, setEditStartDate] = useState("");
    const [editDueDate, setEditDueDate] = useState("");
    const [editMaturityDate, setEditMaturityDate] = useState("");
    const [editScheme, setEditScheme] = useState("RD");
    const [editStatus, setEditStatus] = useState("Running");
    const [editNotes, setEditNotes] = useState("");
    const [saving, setSaving] = useState(false);

    // Password Reset State
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [resettingPassword, setResettingPassword] = useState(false);

    useEffect(() => {
        if (!phone) {
            setError("No account number specified.");
            setLoading(false);
            return;
        }

        let active = true;

        fetch(apiUrl(`/api/customers/${encodeURIComponent(phone)}`), {
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch customer");
                return res.json();
            })
            .then((data: Customer) => {
                if (!active) return;
                setUser(data);
                setEditName(data.name || "");
                setEditMobileNumber(data.mobileNumber || "");
                setEditPaidMonths(data.paidMonths || 0);
                setEditDurationMonths(data.durationMonths || 60);
                setEditMonthlyAmount(data.monthlyAmount || 0);
                setEditTotalAmount(data.totalAmount || 0);
                setEditScheme(data.scheme || "RD");
                setEditStatus(data.status || "Running");
                setEditNotes(data.notes || "");
                setEditStartDate(toDateInput(data.startDate));
                setEditDueDate(toDateInput(data.dueDate));
                setEditMaturityDate(toDateInput(data.maturityDate));
            })
            .catch(() => {
                if (active) setError("Failed to fetch customer. Verify server status.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [phone]);

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);
        setSuccessMessage("");

        try {
            const res = await fetch(apiUrl(`/api/admin/control/update/${user._id}`), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
                },
                body: JSON.stringify({
                    name: editName.trim(),
                    mobileNumber: editMobileNumber.trim(),
                    paidMonths: Number(editPaidMonths),
                    durationMonths: Number(editDurationMonths),
                    monthlyAmount: Number(editMonthlyAmount),
                    totalAmount: Number(editTotalAmount),
                    startDate: editStartDate ? new Date(editStartDate).toISOString() : null,
                    dueDate: editDueDate ? new Date(editDueDate).toISOString() : null,
                    maturityDate: editMaturityDate ? new Date(editMaturityDate).toISOString() : null,
                    scheme: editScheme,
                    status: editStatus,
                    notes: editNotes.trim(),
                }),
            });

            if (!res.ok) throw new Error("Update failed");

            const updatedData = await res.json();
            setUser(updatedData);
            setIsEditing(false);
            setSuccessMessage("Customer profile updated and synced successfully!");
            setTimeout(() => setSuccessMessage(""), 4000);
        } catch {
            alert("Error updating customer details.");
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordReset = async () => {
        if (!user || !newPassword.trim()) return;

        if (newPassword.trim().length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        setResettingPassword(true);
        try {
            const res = await fetch(apiUrl("/api/admin/update-user-password"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
                },
                body: JSON.stringify({ userId: user._id, newPassword: newPassword.trim() }),
            });

            const data = await res.json();
            if (res.ok) {
                alert("Customer password updated successfully!");
                setShowPasswordModal(false);
                setNewPassword("");
            } else {
                alert(data.message || "Failed to update password.");
            }
        } catch {
            alert("Error updating password.");
        } finally {
            setResettingPassword(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!user) return;
        if (!confirm(`Delete customer "${user.name}" (A/C: ${user.phone})? This will also remove their collection records and cannot be undone.`)) {
            return;
        }
        try {
            const res = await fetch(apiUrl(`/api/admin/control/customer/${user._id}`), {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
                },
            });
            const data = await res.json();
            if (res.ok) {
                router.push("/admin/customers");
            } else {
                alert(data.error || "Failed to delete account.");
            }
        } catch {
            alert("Error deleting account.");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <svg className="animate-spin h-5 w-5 text-slate-500 mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Loading Customer...</span>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl text-xs font-semibold text-rose-600">
                {error || "No data found for this account."}
            </div>
        );
    }

    const startDateStr = user.startDate ? new Date(user.startDate).toLocaleDateString("en-IN", { dateStyle: "long" }) : "Not set";
    const dueDateStr = user.dueDate ? new Date(user.dueDate).toLocaleDateString("en-IN", { dateStyle: "long" }) : "Not available";
    const maturityDateStr = user.maturityDate ? new Date(user.maturityDate).toLocaleDateString("en-IN", { dateStyle: "long" }) : "Not available";
    const remainingMonths = Math.max(user.durationMonths - user.paidMonths, 0);

    return (
        <div className="space-y-6">
            {/* Header & Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <button
                        onClick={() => router.push("/admin/customers")}
                        className="text-xs text-slate-500 hover:text-slate-800 font-bold mb-2 flex items-center gap-1 cursor-pointer"
                    >
                        ← Back to Portfolios
                    </button>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        Customer Ledger File
                    </h1>
                </div>

                <div className="flex flex-wrap gap-2">
                    {user.mobileNumber && (
                        <a
                            href={formatWhatsAppUrl(user.mobileNumber)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl transition cursor-pointer"
                        >
                            💬 WhatsApp Customer
                        </a>
                    )}
                    <button
                        onClick={() => setShowPasswordModal(true)}
                        className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                        🔑 Reset Password
                    </button>

                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                            isEditing
                                ? "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                    >
                        {isEditing ? "Cancel" : "✏️ Edit Ledger"}
                    </button>

                    <button
                        onClick={handleDeleteAccount}
                        className="px-4 py-2 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                        🗑️ Delete Account
                    </button>
                </div>
            </div>

            {(user.isMaturingSoon || user.isMaturityReached) && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs font-bold text-amber-800 flex items-center gap-2">
                    <span>🔔</span>
                    <span>
                        Maturity Alert: This account is marked <strong>{user.maturityAlertLabel}</strong> (Maturity Date: {maturityDateStr}).
                    </span>
                </div>
            )}

            {successMessage && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs font-bold text-emerald-700"
                >
                    🎉 {successMessage}
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEDGER DETAILS PANEL */}
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)]">
                    <h2 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase mb-4">
                        Investment Information
                    </h2>

                    {isEditing ? (
                        <div className="space-y-4 text-xs">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Holder Name</label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">WhatsApp / Mobile Number</label>
                                    <input
                                        type="text"
                                        value={editMobileNumber}
                                        onChange={(e) => setEditMobileNumber(e.target.value)}
                                        placeholder="10-digit mobile number"
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Scheme Type</label>
                                    <select
                                        value={editScheme}
                                        onChange={(e) => setEditScheme(e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-bold"
                                    >
                                        {settings.rdTypes.map((r) => (
                                            <option key={r.code} value={r.code}>
                                                {r.name} ({r.code})
                                            </option>
                                        ))}
                                        {!settings.rdTypes.some((r) => r.code.toUpperCase() === (editScheme || "RD").toUpperCase()) && (
                                            <option value={editScheme}>{editScheme}</option>
                                        )}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Status</label>
                                    <select
                                        value={editStatus}
                                        onChange={(e) => setEditStatus(e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-bold"
                                    >
                                        <option value="Running">Running</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Monthly Installment (₹)</label>
                                    <input
                                        type="number"
                                        value={editMonthlyAmount}
                                        onChange={(e) => setEditMonthlyAmount(Number(e.target.value))}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Paid Months</label>
                                    <input
                                        type="number"
                                        value={editPaidMonths}
                                        onChange={(e) => setEditPaidMonths(Number(e.target.value))}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Tenure Duration (Months)</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={editDurationMonths}
                                        onChange={(e) => setEditDurationMonths(Number(e.target.value))}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Total Existing Saved (₹)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={editTotalAmount}
                                        onChange={(e) => setEditTotalAmount(Number(e.target.value))}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Tenure Start Date</label>
                                    <input
                                        type="date"
                                        value={editStartDate}
                                        onChange={(e) => setEditStartDate(e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Tenure End / Maturity Date</label>
                                    <input
                                        type="date"
                                        value={editMaturityDate}
                                        onChange={(e) => setEditMaturityDate(e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Next Installment Due Date</label>
                                    <input
                                        type="date"
                                        value={editDueDate}
                                        onChange={(e) => setEditDueDate(e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Notes</label>
                                    <input
                                        type="text"
                                        value={editNotes}
                                        onChange={(e) => setEditNotes(e.target.value)}
                                        placeholder="Optional notes"
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-blue-500 transition-all text-slate-800 font-medium"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                                >
                                    {saving ? "Saving..." : "Save Ledger Changes"}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 divide-y divide-slate-100 text-xs">
                            <DetailRow label="Account Holder" value={user.name} />
                            <DetailRow label="HPO Account Number" value={user.phone} />
                            <DetailRow label="WhatsApp / Mobile Number" value={user.mobileNumber || "Not added"} />
                            <DetailRow label="Ledger Plan Scheme" value={user.scheme || "RD"} />
                            <DetailRow label="Monthly Instalment" value={`₹${user.monthlyAmount.toLocaleString("en-IN")}`} />
                            <DetailRow label="Total Principal / Existing Saved" value={`₹${user.totalAmount.toLocaleString("en-IN")} (${user.paidMonths} / ${user.durationMonths} months)`} />
                            <DetailRow label="Remaining Target Period" value={`${remainingMonths} months left`} />
                            <DetailRow label="Tenure Start Date" value={startDateStr} />
                            <DetailRow label="Next Installment Due" value={dueDateStr} />
                            <DetailRow label="Tenure End / Maturity Date" value={maturityDateStr} />
                            <DetailRow label="Current Status" value={user.status} />
                            {user.notes && <DetailRow label="Notes" value={user.notes} />}
                        </div>
                    )}
                </div>

                {/* SIDEBAR CONTEXT CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-400 flex flex-col justify-between">
                    <div>
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">Security Credentials</span>
                        <h3 className="text-white font-bold text-sm tracking-tight mt-3">Default Account Key</h3>
                        <p className="text-[11px] leading-relaxed mt-2 text-slate-500">
                            The default customer password is set to the <strong>last 4 digits</strong> of their account number:
                        </p>
                        <div className="bg-slate-800 border border-slate-750 p-3 rounded-2xl mt-3 text-center">
                            <code className="text-amber-400 font-bold text-base tracking-widest">{user.phone.slice(-4)}</code>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-800/80 text-[10px] leading-relaxed text-slate-500">
                        🔑 Changing a user&apos;s password here overrides the default last-4-digits key they use to access their dashboard.
                    </div>
                </div>
            </div>

            {/* PASSWORD RESET MODAL */}
            <AnimatePresence>
                {showPasswordModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowPasswordModal(false)}
                            className="absolute inset-0 bg-black"
                        />

                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-white border border-slate-100 rounded-3xl p-6 w-full max-w-sm shadow-xl z-50 text-xs"
                        >
                            <h3 className="font-extrabold text-sm text-slate-900 tracking-tight mb-2">
                                Change Password for {user.name}
                            </h3>
                            <p className="text-slate-500 mb-4 leading-relaxed">
                                Enter a new secure password for this customer account. Minimum 6 characters.
                            </p>

                            <input
                                type="text"
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl mb-4 bg-slate-50/50 text-xs focus:bg-white focus:border-blue-500 outline-none transition"
                            />

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => setShowPasswordModal(false)}
                                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handlePasswordReset}
                                    disabled={resettingPassword}
                                    className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                                >
                                    {resettingPassword ? "Updating..." : "Update Password"}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-center py-3.5 gap-4">
            <span className="text-slate-500 font-medium">{label}</span>
            <span className="font-bold text-slate-850 text-right">{value}</span>
        </div>
    );
}

export default function CustomerDetailPage() {
    return (
        <Suspense
            fallback={
                <div className="flex items-center justify-center p-12">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Loading Customer...</span>
                </div>
            }
        >
            <CustomerDetailContent />
        </Suspense>
    );
}
