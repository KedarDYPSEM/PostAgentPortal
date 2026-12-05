"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { apiUrl } from "@/lib/api";

export default function AdminLogin() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    const login = async () => {
        setErrorMessage("");
        
        if (!username.trim()) {
            setErrorMessage("Username is required.");
            return;
        }
        if (!password) {
            setErrorMessage("Password is required.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(apiUrl("/api/admin/login"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username: username.trim(), password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setErrorMessage(data.message || "Invalid admin credentials.");
                return;
            }

            localStorage.setItem("adminToken", data.token);
            router.push("/admin");

        } catch (err) {
            console.error("Admin Login Error:", err);
            setErrorMessage("Server error. Please ensure the backend is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(244,63,94,0.1),transparent_50%)] px-4">
            
            {/* Background Glow */}
            <div className="absolute w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] top-10 right-10 animate-pulse" />
            
            <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative bg-white border border-slate-100 w-full max-w-sm p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.04)]"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                        Admin Portal
                    </span>
                    <h1 className="text-xl font-extrabold text-slate-900 mt-4 tracking-tight">
                        Authorized Agent Access
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Secure administration credentials required
                    </p>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                    <motion.div 
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-5 p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 flex items-start gap-2"
                    >
                        <span className="text-sm mt-0.5">⚠️</span>
                        <p className="leading-relaxed font-medium">{errorMessage}</p>
                    </motion.div>
                )}

                {/* Input Fields */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                            Username
                        </label>
                        <input
                            type="text"
                            placeholder="Enter admin username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={loading}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/30 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all disabled:opacity-60"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                            Password
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/30 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all disabled:opacity-60"
                        />
                    </div>
                </div>

                {/* Login Button */}
                <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={login}
                    disabled={loading}
                    className="w-full mt-6 bg-slate-900 hover:bg-slate-850 text-white py-3 rounded-xl font-bold text-sm shadow-md hover:shadow-lg active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Authenticating...
                        </>
                    ) : (
                        "Verify and Enter"
                    )}
                </motion.button>
            </motion.div>
        </div>
    );
}
