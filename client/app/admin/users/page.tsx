"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";

type UserProfile = {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    createdAt: string;
    linkedAccountsCount: number;
    accountNumbers: string[];
};

export default function UsersManagementPage() {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Details/Editing state
    const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
    const [detailAccounts, setDetailAccounts] = useState<any[]>([]);
    const [loadingDetails, setLoadingDetails] = useState(false);

    // Link account state
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
    const [newLinkAccountNo, setNewLinkAccountNo] = useState("");
    const [linkLoading, setLinkLoading] = useState(false);

    const fetchProfiles = async () => {
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/admin/control/users"), {
                headers: {
                    Authorization: `Bearer ${token || ""}`
                }
            });
            if (!res.ok) throw new Error("Failed to fetch user profiles");
            const data = await res.json();
            setProfiles(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Failed to load registered customer profiles.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfiles();
    }, []);

    const showDetails = async (profile: UserProfile) => {
        setSelectedProfile(profile);
        setLoadingDetails(true);
        setDetailAccounts([]);
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(`/api/admin/control/users/${profile._id}`), {
                headers: {
                    Authorization: `Bearer ${token || ""}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                setDetailAccounts(data.accounts || []);
            }
        } catch (err) {
            console.error("Error fetching detail accounts:", err);
        } finally {
            setLoadingDetails(false);
        }
    };

    const handleDeleteProfile = async (id: string) => {
        if (!confirm("Are you sure you want to delete this customer profile? This will remove their login identity and clear all their account mappings, but will keep their HPO ledger records intact.")) {
            return;
        }

        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(`/api/admin/control/users/${id}`), {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token || ""}`
                }
            });
            if (res.ok) {
                setSuccessMessage("Customer profile deleted successfully!");
                setSelectedProfile(null);
                fetchProfiles();
                setTimeout(() => setSuccessMessage(""), 4000);
            } else {
                alert("Failed to delete profile.");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server.");
        }
    };

    const handleUnlink = async (accountNo: string) => {
        if (!selectedProfile) return;
        if (!confirm(`Are you sure you want to unlink account ${accountNo} from this profile?`)) {
            return;
        }

        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/admin/control/users/unlink"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`
                },
                body: JSON.stringify({
                    userId: selectedProfile._id,
                    accountNo
                })
            });

            if (res.ok) {
                // Refresh details
                showDetails(selectedProfile);
                fetchProfiles();
                setSuccessMessage("Account unlinked successfully!");
                setTimeout(() => setSuccessMessage(""), 3000);
            } else {
                const data = await res.json();
                alert(data.error || "Failed to unlink account.");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server.");
        }
    };

    const handleLinkAccountSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProfile || !newLinkAccountNo.trim()) return;

        setLinkLoading(true);
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/admin/control/users/link"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token || ""}`
                },
                body: JSON.stringify({
                    userId: selectedProfile._id,
                    accountNo: newLinkAccountNo.trim()
                })
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setIsLinkModalOpen(false);
                setNewLinkAccountNo("");
                showDetails(selectedProfile);
                fetchProfiles();
                setSuccessMessage("Account linked successfully!");
                setTimeout(() => setSuccessMessage(""), 3000);
            } else {
                alert(data.error || "Failed to link account. Ensure account number exists in ledger records.");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server.");
        } finally {
            setLinkLoading(false);
        }
    };

    const filteredProfiles = profiles.filter(p => 
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.phone?.includes(search) ||
        p.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Registered Customer Profiles
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                    Manage online login identities, view linked HPO accounts, and map/unmap portfolios.
                </p>
            </div>

            {error && (
                <div className="p-4 rounded-2xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700">
                    {error}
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                
                {/* PROFILES LIST */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="relative w-full">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">
                            🔍
                        </span>
                        <input
                            placeholder="Search profiles by name, phone or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-blue-500 transition-all"
                        />
                    </div>

                    <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs min-w-[500px]">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                        <th className="p-4 text-left">Customer Name</th>
                                        <th className="p-4 text-left">Mobile Phone</th>
                                        <th className="p-4 text-left">Linked Accounts</th>
                                        <th className="p-4 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={4} className="p-10 text-center text-slate-400 font-semibold">
                                                Loading customer profiles...
                                            </td>
                                        </tr>
                                    ) : filteredProfiles.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="p-10 text-center text-slate-400 font-semibold">
                                                No registered customer profiles found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredProfiles.map((profile) => (
                                            <tr 
                                                key={profile._id} 
                                                className={`hover:bg-slate-50/50 transition cursor-pointer ${
                                                    selectedProfile?._id === profile._id ? "bg-blue-50/20" : ""
                                                }`}
                                                onClick={() => showDetails(profile)}
                                            >
                                                <td className="p-4">
                                                    <div>
                                                        <p className="font-bold text-slate-800">{profile.name}</p>
                                                        <p className="text-[10px] text-slate-400 font-medium">{profile.email}</p>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-slate-600 font-semibold">{profile.phone}</td>
                                                <td className="p-4">
                                                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold border border-blue-100 text-[10px]">
                                                        {profile.linkedAccountsCount} Account(s)
                                                    </span>
                                                </td>
                                                <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                                                    <div className="flex gap-2 justify-center">
                                                        <button
                                                            onClick={() => showDetails(profile)}
                                                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg border border-slate-200 transition"
                                                        >
                                                            Links
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteProfile(profile._id)}
                                                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg border border-rose-200 transition"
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
                    </div>
                </div>

                {/* PROFILE DETAIL PANEL */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm min-h-[300px]">
                    <h2 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase mb-4">
                        Profile Mapping Details
                    </h2>

                    {selectedProfile ? (
                        <div className="space-y-4">
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                                <p className="text-slate-800 font-extrabold text-sm">{selectedProfile.name}</p>
                                <div className="text-[11px] text-slate-500 font-medium space-y-1">
                                    <p>📱 Contact Mobile: {selectedProfile.phone}</p>
                                    <p>📧 Email: {selectedProfile.email}</p>
                                    <p>📅 Joined: {new Date(selectedProfile.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Linked HPO Accounts</span>
                                    <button
                                        onClick={() => setIsLinkModalOpen(true)}
                                        className="text-[10px] font-bold text-blue-600 hover:underline"
                                    >
                                        ➕ Map Account
                                    </button>
                                </div>

                                {loadingDetails ? (
                                    <p className="text-xs text-slate-400 font-semibold py-4 text-center">Loading linked ledger entries...</p>
                                ) : detailAccounts.length === 0 ? (
                                    <p className="text-xs text-slate-400 font-medium py-4 text-center italic">No HPO accounts linked to this profile.</p>
                                ) : (
                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                        {detailAccounts.map((account) => (
                                            <div 
                                                key={account.phone} 
                                                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-white hover:shadow-sm transition text-xs"
                                            >
                                                <div>
                                                    <p className="font-bold text-slate-800">💳 {account.phone}</p>
                                                    <p className="text-[10px] text-slate-400 font-medium">{account.scheme} • {account.name}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleUnlink(account.phone)}
                                                    className="p-1 text-[10px] font-bold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 border border-rose-100 transition"
                                                >
                                                    Unmap
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
                            <span className="text-3xl mb-2">👤</span>
                            Select a customer profile to view mappings and link or unlink accounts.
                        </div>
                    )}
                </div>

            </div>

            {/* LINK ACCOUNT MODAL */}
            <AnimatePresence>
                {isLinkModalOpen && selectedProfile && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-slate-100 rounded-3xl p-6 max-w-sm w-full relative shadow-2xl text-xs"
                        >
                            <button 
                                onClick={() => setIsLinkModalOpen(false)}
                                className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 transition cursor-pointer"
                            >
                                ✕
                            </button>

                            <div className="mb-4">
                                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                                    Map Account to {selectedProfile.name}
                                </h3>
                                <p className="text-[10px] text-slate-400 mt-1">
                                    Enter the exact savings account number to map to this profile.
                                </p>
                            </div>

                            <form onSubmit={handleLinkAccountSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        HPO Account Number
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder="Enter Account Number" 
                                        value={newLinkAccountNo}
                                        onChange={(e) => setNewLinkAccountNo(e.target.value)}
                                        disabled={linkLoading}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:border-blue-500 outline-none transition"
                                    />
                                </div>

                                <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsLinkModalOpen(false)}
                                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold rounded-xl transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={linkLoading}
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white font-bold rounded-xl shadow-md transition flex items-center gap-1"
                                    >
                                        {linkLoading ? "Mapping..." : "Map Account"}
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
