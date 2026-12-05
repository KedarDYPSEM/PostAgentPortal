// components/Navbar.tsx
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useTranslation, Locale } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export default function Navbar() {
    const router = useRouter();
    const { locale, setLocale, t } = useTranslation();
    const { settings } = useSettings();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Check login state on mount and when local storage changes
    useEffect(() => {
        const token = localStorage.getItem("token");
        const adminToken = localStorage.getItem("adminToken");
        setIsLoggedIn(!!token);
        setIsAdmin(!!adminToken);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("adminToken");
        setIsLoggedIn(false);
        setIsAdmin(false);
        router.push("/");
        router.refresh();
    };

    return (
        <nav className={`sticky top-0 z-50 w-full transition-all duration-350 border-b ${
            isScrolled 
                ? "backdrop-blur-xl bg-white/75 border-slate-200/80 shadow-md py-2" 
                : "backdrop-blur-md bg-white/90 border-slate-100 shadow-sm py-4"
        }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">

                {/* LEFT: Logo & Brand */}
                <div
                    className="flex items-center gap-3 cursor-pointer group transition-all duration-200 hover:scale-[1.02]"
                    onClick={() => router.push("/")}
                >
                    <div className="relative overflow-hidden rounded-lg p-1 bg-gradient-to-tr from-amber-50 to-orange-100 border border-orange-200/55 group-hover:scale-105 transition-all duration-200">
                        <Image
                            src="/india-post.png"
                            alt="India Post Logo"
                            width={42}
                            height={42}
                            style={{ width: "auto", height: "auto" }}
                            priority
                            className="drop-shadow-sm"
                        />
                    </div>
                    <div>
                        <h1 className="font-extrabold text-red-600 text-lg tracking-tight leading-none group-hover:text-red-700 transition-colors">
                            {t("navbar.brandTitle")}
                        </h1>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                            {settings.agentRoleLabel}
                        </p>
                    </div>
                </div>

                {/* CENTER: Authority Identity */}
                <div className="hidden lg:flex flex-col items-center justify-center">
                    <h2 className="text-slate-800 font-extrabold text-sm tracking-tight max-w-xs truncate">
                        {settings.officeAddress}
                    </h2>
                    <span className="bg-amber-50 text-amber-800 text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider mt-1 border border-amber-200 shadow-sm">
                        Authorized Agent Portal
                    </span>
                </div>

                {/* RIGHT: Login Actions & Language Select - Desktop */}
                <div className="hidden sm:flex items-center gap-3">
                    {/* Language Switcher */}
                    <div className="flex items-center gap-1.5 mr-2">
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                            🌐
                        </span>
                        <select 
                            value={locale} 
                            onChange={(e) => setLocale(e.target.value as Locale)}
                            className="bg-slate-55 border border-slate-200 text-[11px] font-extrabold text-slate-600 rounded-xl px-2 py-1.5 outline-none cursor-pointer hover:border-slate-300 transition"
                        >
                            <option value="en">English</option>
                            <option value="hi">हिंदी</option>
                            <option value="lh">Hinglish</option>
                        </select>
                    </div>

                    {isAdmin ? (
                        <>
                            <button
                                onClick={() => router.push("/admin")}
                                className="px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
                            >
                                Agent Panel
                            </button>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition cursor-pointer"
                            >
                                {t("navbar.logout")}
                            </button>
                        </>
                    ) : isLoggedIn ? (
                        <>
                            <button
                                onClick={() => router.push("/dashboard")}
                                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition cursor-pointer"
                            >
                                {t("navbar.dashboard")}
                            </button>
                            <button
                                onClick={handleLogout}
                                className="px-5 py-2.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition cursor-pointer"
                            >
                                {t("navbar.logout")}
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => router.push("/login?mode=direct")}
                                className="px-3.5 py-2.5 text-xs font-extrabold text-blue-600 hover:bg-blue-50 rounded-xl transition border border-blue-200 cursor-pointer"
                            >
                                🔎 {locale === "hi" ? "सीधा खाता" : locale === "lh" ? "Direct View" : "Direct View"}
                            </button>
                            <button
                                onClick={() => router.push("/login?mode=profile")}
                                className="px-3.5 py-2.5 text-xs font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-[0_4px_12px_rgba(37,99,235,0.25)] hover:from-blue-700 hover:to-indigo-700 hover:scale-[1.02] hover:shadow-[0_6px_20px_rgba(37,99,235,0.35)] active:scale-95 transition cursor-pointer"
                            >
                                👤 {locale === "hi" ? "लॉगिन करें" : locale === "lh" ? "Profile Login" : "Profile Login"}
                            </button>
                            <button
                                onClick={() => router.push("/register")}
                                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-105 rounded-xl transition cursor-pointer"
                            >
                                📝 {locale === "hi" ? "रजिस्टर" : locale === "lh" ? "Register" : "Register"}
                            </button>
                            <button
                                onClick={() => router.push("/admin-login")}
                                className="px-3.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-xl transition cursor-pointer border border-slate-200 bg-white"
                            >
                                🛠️ {t("navbar.adminLogin")}
                            </button>
                        </>
                    )}
                </div>

                {/* MOBILE MENU BUTTON */}
                <div className="flex sm:hidden items-center gap-2">
                    {/* Mobile Language Select */}
                    <select 
                        value={locale} 
                        onChange={(e) => setLocale(e.target.value as Locale)}
                        className="bg-slate-50 border border-slate-200 text-[10px] font-extrabold text-slate-600 rounded-lg px-1.5 py-1 outline-none cursor-pointer"
                    >
                        <option value="en">EN</option>
                        <option value="hi">हि</option>
                        <option value="lh">LH</option>
                    </select>

                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
                        aria-label="Toggle Menu"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {mobileMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

            </div>

            {/* MOBILE DRAWER */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="sm:hidden w-full border-t border-slate-100 bg-white/95 backdrop-blur-xl px-4 py-4 space-y-3"
                    >
                        <div className="block lg:hidden pb-3 border-b border-slate-100 text-center">
                            <h2 className="text-slate-800 font-extrabold text-xs">
                                {settings.officeAddress}
                            </h2>
                            <span className="inline-block bg-amber-50 text-amber-800 text-[8px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider mt-1 border border-amber-200">
                                Authorized Agent Portal
                            </span>
                        </div>
                        <div className="flex flex-col gap-2">
                            {isAdmin ? (
                                <>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.push("/admin");
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition"
                                    >
                                        Agent Panel
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            handleLogout();
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-bold bg-rose-50 text-rose-600 rounded-xl transition"
                                    >
                                        {t("navbar.logout")}
                                    </button>
                                </>
                            ) : isLoggedIn ? (
                                <>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.push("/dashboard");
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition"
                                    >
                                        {t("navbar.dashboard")}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            handleLogout();
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-bold bg-rose-50 text-rose-600 rounded-xl transition"
                                    >
                                        {t("navbar.logout")}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.push("/login?mode=direct");
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-extrabold text-blue-600 bg-blue-50/50 border border-blue-200 rounded-xl transition"
                                    >
                                        🔎 {locale === "hi" ? "सीधा खाता देखें" : locale === "lh" ? "Direct Account View" : "Direct Account View"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.push("/login?mode=profile");
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-extrabold bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition"
                                    >
                                        👤 {locale === "hi" ? "प्रोफ़ाइल लॉगिन" : locale === "lh" ? "Profile Login" : "Profile Login"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.push("/register");
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-bold text-slate-750 bg-slate-50 rounded-xl transition"
                                    >
                                        📝 {locale === "hi" ? "रजिस्टर करें" : locale === "lh" ? "Register Profile" : "Register Profile"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.push("/admin-login");
                                        }}
                                        className="w-full text-center py-2.5 text-xs font-bold text-slate-500 bg-white border border-slate-200 rounded-xl transition"
                                    >
                                        🛠️ {t("navbar.adminLogin")}
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}