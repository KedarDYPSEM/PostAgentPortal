"use client";

import { useState, useEffect, useRef } from "react";
import { apiUrl } from "@/lib/api";
import { useSettings, RdTypeConfig, FineType } from "@/lib/settings";
import { motion, AnimatePresence } from "framer-motion";

type Customer = {
    _id: string;
    name: string;
    phone: string;
};

export default function Settings() {
    const { settings, applySettings } = useSettings();

    // Portal & Agent Settings State (null = use live settings until edited)
    const [draftAgentName, setDraftAgentName] = useState<string | null>(null);
    const [draftAgentPhoto, setDraftAgentPhoto] = useState<string | null>(null);
    const [draftAgentId, setDraftAgentId] = useState<string | null>(null);
    const [draftAgentRoleLabel, setDraftAgentRoleLabel] = useState<string | null>(null);
    const [draftAgentYears, setDraftAgentYears] = useState<string | null>(null);
    const [draftAgentExperienceTitle, setDraftAgentExperienceTitle] = useState<string | null>(null);
    const [draftAgentQuote, setDraftAgentQuote] = useState<string | null>(null);
    const [draftOfficeTimings, setDraftOfficeTimings] = useState<string | null>(null);
    const [draftContactPhone, setDraftContactPhone] = useState<string | null>(null);
    const [draftOfficeAddress, setDraftOfficeAddress] = useState<string | null>(null);
    const [draftCollectors, setDraftCollectors] = useState<string[] | null>(null);
    const [newCollector, setNewCollector] = useState("");
    const [draftUpiAccounts, setDraftUpiAccounts] = useState<string[] | null>(null);
    const [newUpiAccount, setNewUpiAccount] = useState("");
    const [draftRdTypes, setDraftRdTypes] = useState<RdTypeConfig[] | null>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);

    const agentName = draftAgentName ?? settings.agentName;
    const agentPhoto = draftAgentPhoto ?? settings.agentPhoto;
    const agentId = draftAgentId ?? settings.agentId;
    const agentRoleLabel = draftAgentRoleLabel ?? settings.agentRoleLabel;
    const agentYears = draftAgentYears ?? settings.agentYears;
    const agentExperienceTitle = draftAgentExperienceTitle ?? settings.agentExperienceTitle;
    const agentQuote = draftAgentQuote ?? settings.agentQuote;
    const officeTimings = draftOfficeTimings ?? settings.officeTimings;
    const contactPhone = draftContactPhone ?? settings.contactPhone;
    const officeAddress = draftOfficeAddress ?? settings.officeAddress;
    const collectors = draftCollectors ?? settings.collectors;
    const upiAccounts = draftUpiAccounts ?? settings.upiAccounts;
    const rdTypes = draftRdTypes ?? settings.rdTypes;
    const setAgentName = (v: string) => setDraftAgentName(v);
    const setAgentPhoto = (v: string) => setDraftAgentPhoto(v);
    const setAgentId = (v: string) => setDraftAgentId(v);
    const setAgentRoleLabel = (v: string) => setDraftAgentRoleLabel(v);
    const setAgentYears = (v: string) => setDraftAgentYears(v);
    const setAgentExperienceTitle = (v: string) => setDraftAgentExperienceTitle(v);
    const setAgentQuote = (v: string) => setDraftAgentQuote(v);
    const setOfficeTimings = (v: string) => setDraftOfficeTimings(v);
    const setContactPhone = (v: string) => setDraftContactPhone(v);
    const setOfficeAddress = (v: string) => setDraftOfficeAddress(v);
    const setCollectors = (v: string[]) => setDraftCollectors(v);
    const setUpiAccounts = (v: string[]) => setDraftUpiAccounts(v);
    const setRdTypes = (updater: RdTypeConfig[] | ((prev: RdTypeConfig[]) => RdTypeConfig[])) => {
        setDraftRdTypes((prev) => {
            const base = prev ?? settings.rdTypes;
            return typeof updater === "function" ? updater(base) : updater;
        });
    };

    // New RD Type Form
    const [newTypeName, setNewTypeName] = useState("");
    const [newTypeCode, setNewTypeCode] = useState("");
    const [newTypeFineType, setNewTypeFineType] = useState<FineType>("percentage");
    const [newTypeFineValue, setNewTypeFineValue] = useState("1");
    const [newTypeDuration, setNewTypeDuration] = useState("60");

    const [savingSettings, setSavingSettings] = useState(false);
    const [settingsSuccess, setSettingsSuccess] = useState("");
    const [settingsError, setSettingsError] = useState("");

    // Admin Password State
    const [adminPassword, setAdminPassword] = useState("");
    const [adminUpdating, setAdminUpdating] = useState(false);
    const [adminSuccess, setAdminSuccess] = useState("");
    const [adminError, setAdminError] = useState("");

    // User Password State
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedUser, setSelectedUser] = useState<Customer | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [userPassword, setUserPassword] = useState("");
    const [userUpdating, setUserUpdating] = useState(false);
    const [userSuccess, setUserSuccess] = useState("");
    const [userError, setUserError] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const token = localStorage.getItem("adminToken");
        fetch(apiUrl("/api/customers"), {
            headers: {
                Authorization: `Bearer ${token || ""}`,
            },
        })
            .then((res) => res.json())
            .then((data) => {
                setCustomers(Array.isArray(data) ? data : []);
            })
            .catch((err) => console.error("Error loading customer autocomplete:", err));
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setSettingsError("Please select a valid image file (JPG, PNG, WebP).");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const maxDim = 500;
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const w = Math.max(1, Math.round(img.width * scale));
                const h = Math.max(1, Math.round(img.height * scale));
                const canvas = document.createElement("canvas");
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext("2d");
                if (ctx) {
                    ctx.drawImage(img, 0, 0, w, h);
                    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
                    setAgentPhoto(dataUrl);
                    setSettingsError("");
                }
            };
            if (typeof reader.result === "string") {
                img.src = reader.result;
            }
        };
        reader.readAsDataURL(file);
        e.target.value = "";
    };

    const savePortalSettings = async (
        override?: Partial<{
            agentName: string;
            agentPhoto: string;
            agentId: string;
            agentRoleLabel: string;
            agentYears: string;
            agentExperienceTitle: string;
            agentQuote: string;
            officeTimings: string;
            contactPhone: string;
            officeAddress: string;
            collectors: string[];
            upiAccounts: string[];
            rdTypes: RdTypeConfig[];
        }>
    ) => {
        setSettingsSuccess("");
        setSettingsError("");

        const payload = {
            agentName: (override?.agentName ?? agentName).trim(),
            agentPhoto: (override?.agentPhoto ?? agentPhoto).trim(),
            agentId: (override?.agentId ?? agentId).trim(),
            agentRoleLabel: (override?.agentRoleLabel ?? agentRoleLabel).trim(),
            agentYears: (override?.agentYears ?? agentYears).trim(),
            agentExperienceTitle: (override?.agentExperienceTitle ?? agentExperienceTitle).trim(),
            agentQuote: (override?.agentQuote ?? agentQuote).trim(),
            officeTimings: (override?.officeTimings ?? officeTimings).trim(),
            contactPhone: (override?.contactPhone ?? contactPhone).trim(),
            officeAddress: (override?.officeAddress ?? officeAddress).trim(),
            collectors: override?.collectors ?? collectors,
            upiAccounts: override?.upiAccounts ?? upiAccounts,
            rdTypes: override?.rdTypes ?? rdTypes,
        };

        if (!payload.agentName) {
            setSettingsError("Agent name cannot be empty.");
            return;
        }

        setSavingSettings(true);
        try {
            const res = await fetch(apiUrl("/api/settings"), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                applySettings(data.data);
                setDraftAgentName(null);
                setDraftAgentPhoto(null);
                setDraftAgentId(null);
                setDraftAgentRoleLabel(null);
                setDraftAgentYears(null);
                setDraftAgentExperienceTitle(null);
                setDraftAgentQuote(null);
                setDraftOfficeTimings(null);
                setDraftContactPhone(null);
                setDraftOfficeAddress(null);
                setDraftCollectors(null);
                setDraftUpiAccounts(null);
                setDraftRdTypes(null);
                setSettingsSuccess("Settings saved and applied across the portal!");
                setTimeout(() => setSettingsSuccess(""), 4000);
            } else {
                setSettingsError(data.message || "Failed to save settings.");
            }
        } catch {
            setSettingsError("Unable to connect to the server.");
        } finally {
            setSavingSettings(false);
        }
    };

    const handleAddCollector = () => {
        const val = newCollector.trim();
        if (!val) return;
        if (!collectors.some((c) => c.toLowerCase() === val.toLowerCase())) {
            setCollectors([...collectors, val]);
        }
        setNewCollector("");
    };

    const handleRemoveCollector = (name: string) => {
        setCollectors(collectors.filter((c) => c !== name));
    };

    const handleAddUpiAccount = () => {
        const val = newUpiAccount.trim();
        if (!val) return;
        if (!upiAccounts.some((u) => u.toLowerCase() === val.toLowerCase())) {
            setUpiAccounts([...upiAccounts, val]);
        }
        setNewUpiAccount("");
    };

    const handleRemoveUpiAccount = (name: string) => {
        setUpiAccounts(upiAccounts.filter((u) => u !== name));
    };

    const handleUpdateRdType = (idx: number, patch: Partial<RdTypeConfig>) => {
        setRdTypes((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
        );
    };

    const handleAddRdType = () => {
        setSettingsError("");
        const name = newTypeName.trim();
        const code = (newTypeCode.trim() || name)
            .toUpperCase()
            .replace(/[^A-Z0-9_-]/g, "");

        if (!name || !code) {
            setSettingsError("Please enter a valid RD / Scheme name and code.");
            return;
        }
        if (rdTypes.some((r) => r.code.toUpperCase() === code)) {
            setSettingsError(`Scheme code '${code}' already exists.`);
            return;
        }

        const nextType: RdTypeConfig = {
            code,
            name,
            fineType: newTypeFineType,
            fineValue: Math.max(0, Number(newTypeFineValue) || 0),
            defaultDurationMonths: Math.max(1, Number(newTypeDuration) || 60),
            active: true,
        };

        const updated = [...rdTypes, nextType];
        setRdTypes(updated);
        setNewTypeName("");
        setNewTypeCode("");
        setNewTypeFineType("percentage");
        setNewTypeFineValue("1");
        setNewTypeDuration("60");
    };

    const handleDeleteRdType = (code: string) => {
        if (rdTypes.length <= 1) {
            setSettingsError("At least one RD / Scheme type must remain.");
            return;
        }
        setRdTypes(rdTypes.filter((r) => r.code !== code));
    };

    const updateAdminPassword = async () => {
        setAdminSuccess("");
        setAdminError("");

        if (!adminPassword || adminPassword.length < 6) {
            setAdminError("Password must be at least 6 characters.");
            return;
        }

        setAdminUpdating(true);
        try {
            const res = await fetch(apiUrl("/api/admin/change-password"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
                },
                body: JSON.stringify({ newPassword: adminPassword }),
            });

            const data = await res.json();
            if (res.ok) {
                setAdminSuccess("Admin password changed successfully.");
                setAdminPassword("");
            } else {
                setAdminError(data.message || "Failed to update admin password.");
            }
        } catch {
            setAdminError("Unable to connect to the server.");
        } finally {
            setAdminUpdating(false);
        }
    };

    const updateUserPassword = async () => {
        setUserSuccess("");
        setUserError("");

        if (!selectedUser) {
            setUserError("Please select a customer account first.");
            return;
        }
        if (!userPassword || userPassword.length < 6) {
            setUserError("Password must be at least 6 characters.");
            return;
        }

        setUserUpdating(true);
        try {
            const res = await fetch(apiUrl("/api/admin/update-user-password"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
                },
                body: JSON.stringify({ userId: selectedUser._id, newPassword: userPassword }),
            });

            const data = await res.json();
            if (res.ok) {
                setUserSuccess(`Password for ${selectedUser.name} updated successfully.`);
                setSelectedUser(null);
                setSearchQuery("");
                setUserPassword("");
            } else {
                setUserError(data.message || "Failed to update customer password.");
            }
        } catch {
            setUserError("Unable to connect to the server.");
        } finally {
            setUserUpdating(false);
        }
    };

    const filteredCustomers =
        searchQuery.trim() === ""
            ? []
            : customers
                  .filter(
                      (c) =>
                          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.phone.includes(searchQuery)
                  )
                  .slice(0, 5);

    return (
        <div className="space-y-6 max-w-5xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        Portal, Scheme & Security Settings
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Configure agent branding, collectors, UPI accounts, RD/scheme types with fine rules, and passwords.
                    </p>
                </div>

                <button
                    onClick={() => savePortalSettings()}
                    disabled={savingSettings}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-md transition disabled:opacity-60 cursor-pointer self-start sm:self-auto"
                >
                    {savingSettings ? "Saving..." : "💾 Save Portal Settings"}
                </button>
            </div>

            {settingsSuccess && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-700">
                    ✅ {settingsSuccess}
                </div>
            )}
            {settingsError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-600">
                    ⚠️ {settingsError}
                </div>
            )}

            {/* 0. ADVISOR PROFILE, PHOTO & DETAILS */}
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                            Advisor Photo & Public Profile Details
                        </h2>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Customize the advisor photo, Agent ID, role subtitle, years of experience, message/quote, and office timings shown on the homepage & footer.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() =>
                            savePortalSettings({
                                agentName,
                                agentPhoto,
                                agentId,
                                agentRoleLabel,
                                agentYears,
                                agentExperienceTitle,
                                agentQuote,
                                officeTimings,
                                contactPhone,
                                officeAddress,
                            })
                        }
                        disabled={savingSettings}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer self-start"
                    >
                        Save Profile & Photo
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    {/* Photo Uploader */}
                    <div className="md:col-span-4 flex flex-col items-center text-center bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-3">
                        <div className="h-32 w-32 rounded-full overflow-hidden border-4 border-white shadow-md ring-2 ring-blue-100 bg-slate-200">
                            <img
                                src={agentPhoto || "/father.jpg"}
                                alt={agentName}
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoFileChange}
                            className="hidden"
                        />
                        <div className="flex flex-wrap gap-2 justify-center">
                            <button
                                type="button"
                                onClick={() => photoInputRef.current?.click()}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-bold cursor-pointer"
                            >
                                📷 Upload Photo
                            </button>
                            <button
                                type="button"
                                onClick={() => setAgentPhoto("/father.jpg")}
                                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl text-[11px] font-bold cursor-pointer"
                            >
                                Reset Default
                            </button>
                        </div>
                        <div className="w-full text-left">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Or Image URL
                            </label>
                            <input
                                type="text"
                                value={agentPhoto}
                                onChange={(e) => setAgentPhoto(e.target.value)}
                                placeholder="/father.jpg or https://..."
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] text-slate-700 outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Advisor Details Inputs */}
                    <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Agent ID
                            </label>
                            <input
                                type="text"
                                value={agentId}
                                onChange={(e) => setAgentId(e.target.value)}
                                placeholder="e.g. MIG -0008153"
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Role / Title Subtitle
                            </label>
                            <input
                                type="text"
                                value={agentRoleLabel}
                                onChange={(e) => setAgentRoleLabel(e.target.value)}
                                placeholder="e.g. Authorized India Post Agent"
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Years of Service Badge
                            </label>
                            <input
                                type="text"
                                value={agentYears}
                                onChange={(e) => setAgentYears(e.target.value)}
                                placeholder="e.g. 20+"
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Office Timings
                            </label>
                            <input
                                type="text"
                                value={officeTimings}
                                onChange={(e) => setOfficeTimings(e.target.value)}
                                placeholder="e.g. Mon - Sat: 10:00 AM - 4:00 PM"
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Experience Headline
                            </label>
                            <input
                                type="text"
                                value={agentExperienceTitle}
                                onChange={(e) => setAgentExperienceTitle(e.target.value)}
                                placeholder="e.g. Over 20 Years of Trusted Service"
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 font-bold text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                Message / Quote From Agent
                            </label>
                            <textarea
                                rows={3}
                                value={agentQuote}
                                onChange={(e) => setAgentQuote(e.target.value)}
                                placeholder="Enter your message to customers..."
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 outline-none focus:bg-white focus:border-blue-500 resize-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* 1. AGENT BRANDING + COLLECTORS + UPI ACCOUNTS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Agent Name, Phone & Address */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-3">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                            Agent Branding & Contact
                        </h2>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Updates Agent Name, Phone, and Office Address across Navbar, Footer, Landing Page, Customer Dashboard, and PDF reports.
                        </p>
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                            Agent Name
                        </label>
                        <input
                            type="text"
                            value={agentName}
                            onChange={(e) => setAgentName(e.target.value)}
                            placeholder="Enter Agent Name"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                            Phone / WhatsApp Number
                        </label>
                        <input
                            type="text"
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            placeholder="e.g. +91 9876543210"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                            Office Address / Branch
                        </label>
                        <textarea
                            rows={2}
                            value={officeAddress}
                            onChange={(e) => setOfficeAddress(e.target.value)}
                            placeholder="Enter office address"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition resize-none"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => savePortalSettings({ agentName, contactPhone, officeAddress })}
                        disabled={savingSettings}
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                    >
                        Apply Branding & Contact
                    </button>
                </div>

                {/* Collected By Team */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                            Collected By Options
                        </h2>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Add staff/collector names (e.g., Namrata, Vaibhav) shown in the Collection modal.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newCollector}
                            onChange={(e) => setNewCollector(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAddCollector()}
                            placeholder="e.g. Namrata"
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs outline-none focus:bg-white focus:border-blue-500"
                        />
                        <button
                            type="button"
                            onClick={handleAddCollector}
                            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                        >
                            + Add
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {collectors.map((name) => (
                            <span
                                key={name}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700"
                            >
                                {name}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveCollector(name)}
                                    className="text-slate-400 hover:text-rose-600 font-black cursor-pointer"
                                    title="Remove collector"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>

                {/* UPI Accounts */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                            UPI Accounts
                        </h2>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Manage UPI accounts/apps used when collecting online payments.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newUpiAccount}
                            onChange={(e) => setNewUpiAccount(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAddUpiAccount()}
                            placeholder="e.g. HDFC UPI / GPay"
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs outline-none focus:bg-white focus:border-blue-500"
                        />
                        <button
                            type="button"
                            onClick={handleAddUpiAccount}
                            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                        >
                            + Add
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {upiAccounts.map((acc) => (
                            <span
                                key={acc}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-bold text-indigo-700"
                            >
                                {acc}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveUpiAccount(acc)}
                                    className="text-indigo-400 hover:text-rose-600 font-black cursor-pointer"
                                    title="Remove UPI account"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* 2. RD / SCHEME TYPES & DYNAMIC FINE RULES */}
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                            RD / Scheme Types & Monthly Fine Rules
                        </h2>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Add scheme types (Post RD, Sukanya Yojana, etc.) and configure each type&apos;s monthly late fine (% of installment or fixed ₹/month).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => savePortalSettings({ rdTypes })}
                        disabled={savingSettings}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer self-start"
                    >
                        Save Schemes & Fines
                    </button>
                </div>

                {/* Existing RD Types Table */}
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                    <table className="w-full text-xs min-w-[640px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                <th className="p-3 text-left">Code</th>
                                <th className="p-3 text-left">RD / Scheme Name</th>
                                <th className="p-3 text-left">Fine Calculation</th>
                                <th className="p-3 text-left">Fine Amount / % (per month)</th>
                                <th className="p-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rdTypes.map((item, idx) => (
                                <tr key={item.code} className="hover:bg-slate-50/60">
                                    <td className="p-3 font-mono font-extrabold text-blue-700">{item.code}</td>
                                    <td className="p-3">
                                        <input
                                            type="text"
                                            value={item.name}
                                            onChange={(e) => handleUpdateRdType(idx, { name: e.target.value })}
                                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-blue-500"
                                        />
                                    </td>
                                    <td className="p-3">
                                        <select
                                            value={item.fineType}
                                            onChange={(e) => handleUpdateRdType(idx, { fineType: e.target.value as FineType })}
                                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 bg-white outline-none focus:border-blue-500"
                                        >
                                            <option value="percentage">% of Monthly Amount / month</option>
                                            <option value="fixed">Fixed ₹ / month</option>
                                            <option value="none">No Fine</option>
                                        </select>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex items-center gap-1.5">
                                            <input
                                                type="number"
                                                min={0}
                                                step="0.5"
                                                disabled={item.fineType === "none"}
                                                value={item.fineType === "none" ? 0 : item.fineValue}
                                                onChange={(e) =>
                                                    handleUpdateRdType(idx, {
                                                        fineValue: Math.max(0, Number(e.target.value) || 0),
                                                    })
                                                }
                                                className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-blue-500 disabled:opacity-40"
                                            />
                                            <span className="text-[11px] font-bold text-slate-500">
                                                {item.fineType === "percentage" ? "%" : item.fineType === "fixed" ? "₹" : "-"}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-3 text-center">
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteRdType(item.code)}
                                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Add New RD Type */}
                <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                    <p className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                        + Add New RD / Scheme Type
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        <input
                            type="text"
                            placeholder="Scheme Name (e.g. Sukanya Yojana)"
                            value={newTypeName}
                            onChange={(e) => setNewTypeName(e.target.value)}
                            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            placeholder="Code (e.g. SSY)"
                            value={newTypeCode}
                            onChange={(e) => setNewTypeCode(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono uppercase outline-none focus:border-blue-500"
                        />
                        <select
                            value={newTypeFineType}
                            onChange={(e) => setNewTypeFineType(e.target.value as FineType)}
                            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold outline-none focus:border-blue-500"
                        >
                            <option value="percentage">% / month</option>
                            <option value="fixed">Fixed ₹ / month</option>
                            <option value="none">No Fine</option>
                        </select>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min={0}
                                step="0.5"
                                placeholder="Fine"
                                disabled={newTypeFineType === "none"}
                                value={newTypeFineType === "none" ? "0" : newTypeFineValue}
                                onChange={(e) => setNewTypeFineValue(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-blue-500 disabled:opacity-50"
                            />
                            <button
                                type="button"
                                onClick={handleAddRdType}
                                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. EXISTING SECURITY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 🔑 ADMIN PASSWORD CARD */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.01)] space-y-4">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">Change Admin Password</h2>
                        <p className="text-[11px] text-slate-400 mt-1">Modify the master password used to access this panel.</p>
                    </div>

                    <div className="space-y-3">
                        <input
                            type="password"
                            placeholder="Enter new admin password"
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            disabled={adminUpdating}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition"
                        />

                        {adminSuccess && (
                            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-[11px] font-bold text-emerald-700">
                                {adminSuccess}
                            </div>
                        )}
                        {adminError && (
                            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-[11px] font-bold text-rose-600">
                                {adminError}
                            </div>
                        )}

                        <button
                            onClick={updateAdminPassword}
                            disabled={adminUpdating}
                            className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {adminUpdating ? "Updating..." : "Update Admin Password"}
                        </button>
                    </div>
                </div>

                {/* 👥 CUSTOMER PASSWORD CARD */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.01)] space-y-4">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">Reset Customer Password</h2>
                        <p className="text-[11px] text-slate-400 mt-1">Search for a customer account and set a custom password.</p>
                    </div>

                    <div className="space-y-3 relative" ref={dropdownRef}>
                        {selectedUser ? (
                            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-blue-800">{selectedUser.name}</p>
                                    <p className="text-[10px] text-blue-500 mt-0.5">Account ID: {selectedUser.phone}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedUser(null)}
                                    className="p-1 hover:bg-blue-100 rounded-lg text-blue-600 font-bold"
                                    title="Deselect customer"
                                >
                                    ✕
                                </button>
                            </div>
                        ) : (
                            <div>
                                <input
                                    type="text"
                                    placeholder="Search customer by name or account..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setShowDropdown(true);
                                    }}
                                    onFocus={() => setShowDropdown(true)}
                                    disabled={userUpdating}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition"
                                />

                                <AnimatePresence>
                                    {showDropdown && filteredCustomers.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            className="absolute left-0 right-0 z-20 mt-1 bg-white border border-slate-200 rounded-2xl shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-50"
                                        >
                                            {filteredCustomers.map((user) => (
                                                <button
                                                    key={user._id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedUser(user);
                                                        setShowDropdown(false);
                                                    }}
                                                    className="w-full px-4 py-3 text-left hover:bg-slate-50 text-xs flex flex-col transition cursor-pointer"
                                                >
                                                    <span className="font-bold text-slate-800">{user.name}</span>
                                                    <span className="text-[10px] text-slate-400 mt-0.5">Account: {user.phone}</span>
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        <input
                            type="password"
                            placeholder="Enter new customer password"
                            value={userPassword}
                            onChange={(e) => setUserPassword(e.target.value)}
                            disabled={userUpdating || !selectedUser}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition disabled:opacity-50"
                        />

                        {userSuccess && (
                            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-[11px] font-bold text-emerald-700">
                                {userSuccess}
                            </div>
                        )}
                        {userError && (
                            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-[11px] font-bold text-rose-600">
                                {userError}
                            </div>
                        )}

                        <button
                            onClick={updateUserPassword}
                            disabled={userUpdating || !selectedUser}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {userUpdating ? "Updating..." : "Update Customer Password"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
