"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { apiUrl } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";

export default function Register() {
    const router = useRouter();
    const { t, locale } = useTranslation();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [accountNos, setAccountNos] = useState<string[]>([""]);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleAddAccount = () => {
        setAccountNos([...accountNos, ""]);
    };

    const handleAccountChange = (idx: number, value: string) => {
        const updated = [...accountNos];
        updated[idx] = value;
        setAccountNos(updated);
    };

    const handleRemoveAccount = (idx: number) => {
        if (accountNos.length === 1) return;
        const updated = accountNos.filter((_, i) => i !== idx);
        setAccountNos(updated);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");
        setErrors({});

        const tempErrors: Record<string, string> = {};
        if (!name.trim()) {
            tempErrors.name = locale === "hi" ? "पूरा नाम आवश्यक है।" : "Full name is required.";
        }
        
        if (!email.trim()) {
            tempErrors.email = locale === "hi" ? "ईमेल पता आवश्यक है।" : "Email address is required.";
        } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
            tempErrors.email = locale === "hi" ? "अमान्य ईमेल प्रारूप।" : "Invalid email format.";
        }

        if (!phone.trim()) {
            tempErrors.phone = locale === "hi" ? "मोबाइल नंबर आवश्यक है।" : "Mobile number is required.";
        } else if (!/^\d{10}$/.test(phone.trim())) {
            tempErrors.phone = locale === "hi" ? "मोबाइल नंबर ठीक 10 अंकों का होना चाहिए।" : "Mobile number must be exactly 10 digits.";
        }

        if (!password.trim()) {
            tempErrors.password = locale === "hi" ? "पासवर्ड आवश्यक है।" : "Password is required.";
        } else if (password.trim().length < 6) {
            tempErrors.password = locale === "hi" ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।" : "Password must be at least 6 characters.";
        }

        const validAccountNos = accountNos.map(a => a.trim()).filter(a => a.length > 0);
        if (validAccountNos.length === 0) {
            tempErrors.accountNos = locale === "hi" ? "कम से कम एक खाता संख्या दर्ज करनी होगी।" : "At least one account number must be entered.";
        } else {
            accountNos.forEach((acc, idx) => {
                if (!acc.trim()) {
                    tempErrors[`accountNo_${idx}`] = locale === "hi" ? "खाता संख्या खाली नहीं हो सकती।" : "Account number cannot be empty.";
                } else if (!/^\d+$/.test(acc.trim())) {
                    tempErrors[`accountNo_${idx}`] = locale === "hi" ? "खाता संख्या केवल अंकों में होनी चाहिए।" : "Account number must be digits only.";
                }
            });
        }

        if (Object.keys(tempErrors).length > 0) {
            setErrors(tempErrors);
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(apiUrl("/api/auth/register"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    password: password.trim(),
                    accountNos: validAccountNos,
                }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setSuccessMessage(locale === "hi" ? "प्रोफ़ाइल पंजीकरण सफलतापूर्वक पूर्ण हुआ! रीडायरेक्ट किया जा रहा है..." : "Onboarding completed successfully! Redirecting...");
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                setTimeout(() => {
                    router.push("/dashboard");
                    router.refresh();
                }, 1500);
            } else {
                setErrorMessage(data.message || (locale === "hi" ? "पंजीकरण विफल। खाता विवरण जांचें।" : "Registration failed. Verify account details."));
            }
        } catch (err) {
            console.error("Register Error:", err);
            setErrorMessage(locale === "hi" ? "सर्वर कनेक्शन त्रुटि। कृपया पुनः प्रयास करें।" : "Server connection error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[radial-gradient(ellipse_at_top_right,rgba(219,234,254,0.6),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(224,231,255,0.6),transparent_50%)] px-4 py-12 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute w-96 h-96 bg-blue-400/10 rounded-full blur-[100px] top-10 left-10 animate-pulse" />
            <div className="absolute w-96 h-96 bg-indigo-400/15 rounded-full blur-[120px] bottom-10 right-10 animate-pulse" />

            <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative bg-white/75 backdrop-blur-xl w-full max-w-lg p-8 rounded-3xl shadow-[0_20px_50px_rgba(37,99,235,0.06)] border border-slate-100/90"
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                        Customer Registration
                    </span>
                    <h1 className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
                        {t("register.title")}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
                        {t("register.subtitle")}
                    </p>
                </div>

                {/* Banner Notifications */}
                {errorMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-5 p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 flex items-start gap-2"
                    >
                        <span className="text-sm mt-0.5">⚠️</span>
                        <p className="leading-relaxed font-medium">{errorMessage}</p>
                    </motion.div>
                )}

                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-5 p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-600 flex items-start gap-2"
                    >
                        <span className="text-sm mt-0.5">🎉</span>
                        <p className="leading-relaxed font-medium">{successMessage}</p>
                    </motion.div>
                )}

                {/* Form fields */}
                <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                {t("register.nameLabel")}
                            </label>
                            <input
                                type="text"
                                placeholder="Enter full name"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if (errors.name) setErrors({ ...errors, name: "" });
                                }}
                                disabled={loading}
                                className={`w-full px-4 py-2.5 rounded-xl border ${
                                    errors.name ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                                } bg-white/50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all`}
                            />
                            {errors.name && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
                                    <span>⚠️</span> {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                {t("register.emailLabel")}
                            </label>
                            <input
                                type="email"
                                placeholder="name@domain.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (errors.email) setErrors({ ...errors, email: "" });
                                }}
                                disabled={loading}
                                className={`w-full px-4 py-2.5 rounded-xl border ${
                                    errors.email ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                                } bg-white/50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all`}
                            />
                            {errors.email && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
                                    <span>⚠️</span> {errors.email}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                {t("register.phoneLabel")}
                            </label>
                            <input
                                type="tel"
                                placeholder="Mobile Number"
                                value={phone}
                                onChange={(e) => {
                                    setPhone(e.target.value);
                                    if (errors.phone) setErrors({ ...errors, phone: "" });
                                }}
                                disabled={loading}
                                className={`w-full px-4 py-2.5 rounded-xl border ${
                                    errors.phone ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                                } bg-white/50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all`}
                            />
                            {errors.phone && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
                                    <span>⚠️</span> {errors.phone}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex justify-between items-center">
                                <span>{t("register.passwordLabel")}</span>
                                <span className="text-[9px] text-slate-400 font-normal lowercase">(min 6 chars)</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create profile password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errors.password) setErrors({ ...errors, password: "" });
                                    }}
                                    disabled={loading}
                                    className={`w-full pl-4 pr-11 py-2.5 rounded-xl border ${
                                        errors.password ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                                    } bg-white/50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                                >
                                    {showPassword ? "👁️" : "🙈"}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
                                    <span>⚠️</span> {errors.password}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-slate-100/85 pt-4 space-y-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                                {t("register.accountNoLabel")}
                            </label>
                            <p className="text-[10px] text-slate-400 italic">
                                {t("register.accountNoSub")}
                            </p>
                        </div>
                        
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {errors.accountNos && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1 flex items-center gap-1">
                                    <span>⚠️</span> {errors.accountNos}
                                </p>
                            )}
                            {accountNos.map((accNo, idx) => (
                                <div key={idx} className="space-y-1">
                                    <div className="flex gap-2 items-center">
                                        <input
                                            type="text"
                                            placeholder={`Account Number ${idx + 1}`}
                                            value={accNo}
                                            onChange={(e) => {
                                                handleAccountChange(idx, e.target.value);
                                                if (errors[`accountNo_${idx}`]) {
                                                    const updated = { ...errors };
                                                    delete updated[`accountNo_${idx}`];
                                                    setErrors(updated);
                                                }
                                                if (errors.accountNos) setErrors({ ...errors, accountNos: "" });
                                            }}
                                            disabled={loading}
                                            className={`flex-1 px-4 py-2.5 rounded-xl border ${
                                                errors[`accountNo_${idx}`] ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                                            } bg-white/50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all`}
                                        />
                                        {accountNos.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAccount(idx)}
                                                className="p-2.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold transition-all border border-rose-100 cursor-pointer"
                                                title="Remove Account"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                    {errors[`accountNo_${idx}`] && (
                                        <p className="text-[9px] text-rose-500 font-bold pl-1 flex items-center gap-1">
                                            <span>⚠️</span> {errors[`accountNo_${idx}`]}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleAddAccount}
                            disabled={loading}
                            className="w-full py-2 border border-dashed border-blue-300 text-blue-600 bg-blue-50/30 hover:bg-blue-50 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                            <span>➕</span> Add Another Account
                        </button>
                    </div>

                    <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                {t("register.submittingBtn")}
                            </>
                        ) : (
                            t("register.submitBtn")
                        )}
                    </motion.button>
                </form>

                {/* Back to sign in */}
                <div className="text-center mt-5 text-xs text-slate-500 font-semibold border-t border-slate-100 pt-4">
                    <span>{t("register.alreadyRegistered")} </span>
                    <span
                        onClick={() => router.push("/login")}
                        className="text-blue-600 hover:underline cursor-pointer font-bold"
                    >
                        {t("register.loginLink")}
                    </span>
                </div>
            </motion.div>
        </div>
    );
}
