"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const path = usePathname();
    const { t } = useTranslation();
    const { settings } = useSettings();

    const [ready, setReady] = useState(false);
    const [isAuth, setIsAuth] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const menu = [
        { 
            name: "Dashboard", 
            key: "dashboard",
            path: "/admin",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
                </svg>
            )
        },
        { 
            name: "Customers", 
            key: "customers",
            path: "/admin/customers",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            )
        },
        { 
            name: "Collections", 
            key: "collections",
            path: "/admin/collections",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        },
        { 
            name: "Users", 
            key: "users",
            path: "/admin/users",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            )
        },
        { 
            name: "Feedbacks", 
            key: "feedbacks",
            path: "/admin/feedback",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            )
        },
        { 
            name: "Upload Data", 
            key: "upload",
            path: "/admin/upload",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
            )
        },
        { 
            name: "Settings", 
            key: "settings",
            path: "/admin/settings",
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            )
        },
    ];

    useEffect(() => {
        const token = localStorage.getItem("adminToken");

        const timer = setTimeout(() => {
            if (token) {
                setIsAuth(true);
            } else {
                router.replace("/admin-login");
            }
            setReady(true);
        }, 0);

        return () => clearTimeout(timer);
    }, [router]);

    if (!ready || !isAuth) return null;

    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        router.replace("/admin-login");
    };

    const renderSidebarContent = () => (
        <div className="h-full flex flex-col justify-between py-6 px-4 bg-slate-900 border-r border-slate-800 text-slate-400">
            <div className="space-y-8">
                {/* Branding */}
                <div className="flex items-center gap-3 px-3">
                    <span className="text-xl">🛠️</span>
                    <div>
                        <h1 className="font-extrabold text-sm text-white tracking-tight uppercase">{settings.agentName}</h1>
                        <p className="text-[9px] font-bold text-slate-500 tracking-wider">{t("admin.workspace")}</p>
                    </div>
                </div>

                {/* Menu items */}
                <ul className="space-y-1.5">
                    {menu.map((m) => {
                        const active = path === m.path || (m.path !== "/admin" && path.startsWith(m.path));
                        return (
                            <li
                                key={m.path}
                                onClick={() => {
                                    router.push(m.path);
                                    setSidebarOpen(false);
                                }}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-xs tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                                    active
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/15"
                                        : "hover:bg-slate-800/60 hover:text-slate-200"
                                }`}
                            >
                                {m.icon}
                                <span>{t(`admin.${m.key}`)}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Logout button */}
            <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-rose-950/40 hover:text-rose-400 border border-slate-750 hover:border-rose-900/30 text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>{t("admin.logout")}</span>
            </button>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* DESKTOP SIDEBAR */}
            <aside className="hidden lg:block w-64 h-screen sticky top-0 shrink-0">
                {renderSidebarContent()}
            </aside>

            {/* RESPONSIVE LAYOUT CONTAINER */}
            <div className="flex-1 min-w-0 flex flex-col">
                {/* MOBILE HEADER */}
                <header className="lg:hidden h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-40 px-4 flex items-center justify-between">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                        aria-label="Open Sidebar"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="text-lg">🛠️</span>
                        <span className="font-extrabold text-xs tracking-wider uppercase text-slate-800">{t("admin.workspace")}</span>
                    </div>
                    <div className="w-8" />
                </header>

                {/* MOBILE SIDEBAR OVERLAY DRAWER */}
                <AnimatePresence>
                    {sidebarOpen && (
                        <div className="fixed inset-0 z-50 lg:hidden">
                            {/* Backdrop shadow */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.5 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSidebarOpen(false)}
                                className="fixed inset-0 bg-black"
                            />
                            
                            {/* Sliding panel */}
                            <motion.div
                                initial={{ x: "-100%" }}
                                animate={{ x: 0 }}
                                exit={{ x: "-100%" }}
                                transition={{ type: "tween", duration: 0.25 }}
                                className="fixed inset-y-0 left-0 w-64 max-w-xs z-50"
                            >
                                {renderSidebarContent()}
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* MAIN CONTENT AREA */}
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
