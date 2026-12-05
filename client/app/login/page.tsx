"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { apiUrl } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { useSettings, formatTelHref, formatWhatsAppUrl } from "@/lib/settings";

export default function Login() {
    const router = useRouter();
    const { t, locale } = useTranslation();
    const { settings } = useSettings();

    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loginMode, setLoginMode] = useState<"direct" | "profile">("direct");

    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get("mode");
            if (mode === "direct" || mode === "profile") {
                setLoginMode(mode);
            }
        }
    }, []);

    const handleLogin = async () => {
        setErrorMessage("");
        setErrors({});
        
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
            setErrors(tempErrors);
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(apiUrl("/api/login"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ phone: phone.trim(), password: password.trim() }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                router.push("/dashboard");
                router.refresh();
            } else {
                setErrorMessage(data.message || (locale === "hi" ? "अमान्य विवरण। कृपया पुन: प्रयास करें।" : "Invalid credentials. Please try again."));
            }
        } catch (err) {
            console.error("Login Error:", err);
            setErrorMessage(locale === "hi" ? "सर्वर से कनेक्ट करने में असमर्थ। कृपया इंटरनेट जांचें।" : "Unable to connect to the server. Please verify your connection.");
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
                className="relative bg-white/75 backdrop-blur-xl w-full max-w-md p-8 rounded-3xl shadow-[0_20px_50px_rgba(37,99,235,0.06)] border border-slate-100/90"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                        Customer Portal
                    </span>
                    <h1 className="text-2xl font-extrabold text-slate-900 mt-4 tracking-tight">
                        {t("login.title")}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
                        {t("login.subtitle")}
                    </p>
                </div>

                {/* Error Banner */}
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

                {/* Login Mode Toggle buttons */}
                <div className="flex bg-slate-100 p-1 rounded-2xl gap-1 text-xs mb-5">
                    <button
                        type="button"
                        onClick={() => {
                            setLoginMode("direct");
                            setPhone("");
                            setPassword("");
                            setErrorMessage("");
                            setErrors({});
                        }}
                        className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                            loginMode === "direct"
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
                            setErrorMessage("");
                            setErrors({});
                        }}
                        className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                            loginMode === "profile"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        {t("login.profileTab")}
                    </button>
                </div>

                {/* Mode-specific description */}
                <p className="text-xs text-slate-500 font-semibold leading-relaxed bg-slate-50/50 p-3 rounded-2xl border border-slate-100 mb-5">
                    {loginMode === "direct" ? t("login.directDesc") : t("login.profileDesc")}
                </p>

                {/* Input Fields */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                            {loginMode === "direct" ? t("login.phoneLabelDirect") : t("login.phoneLabelProfile")}
                        </label>
                        <input
                            type="text"
                            placeholder={loginMode === "direct" ? t("login.phonePlaceholderDirect") : t("login.phonePlaceholderProfile")}
                            value={phone}
                            onChange={(e) => {
                                setPhone(e.target.value);
                                if (errors.phone) setErrors({ ...errors, phone: "" });
                            }}
                            disabled={loading}
                            className={`w-full px-4 py-3 rounded-xl border ${
                                errors.phone ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                            } bg-white/50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all disabled:opacity-60`}
                        />
                        {errors.phone && (
                            <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
                                <span>⚠️</span> {errors.phone}
                            </p>
                        )}
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                {loginMode === "direct" ? t("login.passwordLabelDirect") : t("login.passwordLabelProfile")}
                            </label>
                            <span className="text-[10px] text-slate-400 font-semibold italic">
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
                                    if (errors.password) setErrors({ ...errors, password: "" });
                                }}
                                disabled={loading}
                                className={`w-full pl-4 pr-11 py-3 rounded-xl border ${
                                    errors.password ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-200/80 focus:border-blue-500 focus:ring-blue-500/10"
                                } bg-white/50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-4 outline-none transition-all disabled:opacity-60`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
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

                {/* Login Button */}
                <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-xl font-bold text-sm shadow-[0_4px_14px_rgba(37,99,235,0.2)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.3)] active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            {t("login.submittingBtn")}
                        </>
                    ) : (
                        t("login.submitBtn")
                    )}
                </motion.button>

                {/* Onboarding Register Option */}
                <div className="text-center mt-5 text-xs text-slate-500 font-semibold border-t border-slate-100 pt-4">
                    <span>{t("login.noAccount")} </span>
                    <span 
                        onClick={() => router.push("/register")}
                        className="text-blue-600 hover:underline cursor-pointer font-bold"
                    >
                        {t("login.registerLink")}
                    </span>
                </div>

                {/* Trust Badge */}
                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-semibold text-center mt-4">
                    <span className="text-emerald-500">🛡️</span> Secure SSL Encrypted Connection
                </div>

                {/* Help Section */}
                <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                    <div className="flex justify-center gap-4">
                        <a 
                            href={formatTelHref(settings.contactPhone)} 
                            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
                        >
                            <span>📞</span> Call Agent
                        </a>
                        <a 
                            href={formatWhatsAppUrl(settings.contactPhone)} 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-750 transition"
                        >
                            <span>💬</span> WhatsApp
                        </a>
                    </div>
                </div>

            </motion.div>
        </div>
    );
}
