"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiUrl } from "@/lib/api";
import { motion } from "framer-motion";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from "recharts";

type Customer = {
    _id: string;
    name: string;
    phone: string;
    scheme?: string;
    paidMonths: number;
    durationMonths: number;
    monthlyAmount: number;
    totalAmount: number;
    maturityDate?: string | null;
    status: string;
    daysToMaturity?: number | null;
    isMaturingSoon?: boolean;
    isMaturityReached?: boolean;
    maturityAlertLabel?: string;
};

type UserProfile = {
    _id: string;
    name: string;
    email: string;
    phone: string;
    createdAt: string;
    linkedAccountsCount: number;
};

export default function Dashboard() {
    const router = useRouter();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("adminToken");
        
        const fetchCustomers = fetch(apiUrl("/api/customers"), { 
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${token || ""}`
            }
        }).then((res) => {
                if (!res.ok) throw new Error("Failed to fetch customer data");
                return res.json();
            });

        const fetchUsers = fetch(apiUrl("/api/admin/control/users"), {
            headers: {
                Authorization: `Bearer ${token || ""}`
            }
        }).then((res) => {
            if (!res.ok) throw new Error("Failed to fetch registered users");
            return res.json();
        });

        Promise.all([fetchCustomers, fetchUsers])
            .then(([customerData, userData]) => {
                setCustomers(Array.isArray(customerData) ? customerData : []);
                setUsers(Array.isArray(userData) ? userData : []);
            })
            .catch((err) => {
                console.error(err);
                setError("Unable to load dashboard data. Please verify the backend is running.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    // Metric Calculations
    const totalCustomers = customers.length;
    const totalUsers = users.length;
    const runningSchemes = customers.filter(c => c.status !== "Completed").length;
    const completedSchemes = customers.filter(c => c.status === "Completed").length;
    const maturingSoonCustomers = customers
        .filter(c => c.isMaturingSoon || c.isMaturityReached)
        .sort((a, b) => (a.daysToMaturity ?? 999) - (b.daysToMaturity ?? 999));
    
    const monthlyInstallmentPool = customers.reduce(
        (sum, c) => c.status !== "Completed" ? sum + (c.monthlyAmount || 0) : sum, 
        0
    );
    const totalPortfolioValue = customers.reduce(
        (sum, c) => sum + (c.totalAmount || 0), 
        0
    );

    // Chart Data: Breakdown of customer status
    const statusData = [
        { name: "Running Schemes", value: runningSchemes, color: "#3b82f6" },
        { name: "Completed Schemes", value: completedSchemes, color: "#10b981" },
    ];

    // Chart Data: Top portfolios
    const topPortfolios = [...customers]
        .sort((a, b) => b.totalAmount - a.totalAmount)
        .slice(0, 5)
        .map(c => ({
            name: c.name.split(" ")[0], // Use first name for chart spacing
            Amount: c.totalAmount
        }));

    // Get 5 Newest Registered Profiles
    const newestRegisteredUsers = [...users]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Dashboard Overview
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                    Real-time statistics of post office investments, collections, and registered customer profiles.
                </p>
            </div>

            {error && (
                <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700"
                >
                    {error}
                </motion.div>
            )}

            {/* STATS MATRIX */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                <StatCard
                    title="Total Accounts"
                    value={loading ? "..." : totalCustomers}
                    subtitle="Total accounts list"
                    icon="💳"
                    colorClass="text-blue-600 bg-blue-50 border-blue-100"
                />
                <StatCard
                    title="Online Profiles"
                    value={loading ? "..." : totalUsers}
                    subtitle="Registered online users"
                    icon="👥"
                    colorClass="text-purple-600 bg-purple-50 border-purple-100"
                />
                <StatCard
                    title="Running Plans"
                    value={loading ? "..." : runningSchemes}
                    subtitle="Active accounts"
                    icon="⚡"
                    colorClass="text-amber-600 bg-amber-50 border-amber-100"
                />
                <StatCard
                    title="Completed Plans"
                    value={loading ? "..." : completedSchemes}
                    subtitle="Matured accounts"
                    icon="✅"
                    colorClass="text-emerald-600 bg-emerald-50 border-emerald-100"
                />
                <StatCard
                    title="Maturing (≤ 2 Mo)"
                    value={loading ? "..." : maturingSoonCustomers.length}
                    subtitle="Upcoming maturities"
                    icon="🔔"
                    colorClass="text-rose-600 bg-rose-50 border-rose-100"
                />
                <StatCard
                    title="Monthly Target"
                    value={loading ? "..." : `₹${monthlyInstallmentPool.toLocaleString("en-IN")}`}
                    subtitle="Expected monthly target"
                    icon="📥"
                    colorClass="text-indigo-600 bg-indigo-50 border-indigo-100"
                />
            </div>

            {/* MATURITY ALERTS (NEXT 2 MONTHS) */}
            {!loading && maturingSoonCustomers.length > 0 && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-extrabold text-amber-900 tracking-tight uppercase flex items-center gap-2">
                                <span>🔔</span> Maturity Alerts (Next 2 Months)
                            </h2>
                            <p className="text-xs text-amber-700 mt-0.5">
                                {maturingSoonCustomers.length} account(s) maturing within 2 months or ready for closure.
                            </p>
                        </div>
                        <button
                            onClick={() => router.push("/admin/customers")}
                            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-xl cursor-pointer self-start sm:self-auto"
                        >
                            Manage Customers →
                        </button>
                    </div>

                    <div className="overflow-x-auto bg-white rounded-2xl border border-amber-100">
                        <table className="w-full text-xs text-left">
                            <thead>
                                <tr className="bg-amber-50/50 border-b border-amber-100 text-amber-900 font-bold uppercase tracking-wider text-[9px]">
                                    <th className="p-3">Customer</th>
                                    <th className="p-3">A/C No</th>
                                    <th className="p-3">Scheme</th>
                                    <th className="p-3">Maturity Date</th>
                                    <th className="p-3">Alert</th>
                                    <th className="p-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {maturingSoonCustomers.slice(0, 8).map((c) => (
                                    <tr key={c._id} className="hover:bg-amber-50/30">
                                        <td className="p-3 font-bold text-slate-800">{c.name}</td>
                                        <td className="p-3 font-mono text-slate-500">{c.phone}</td>
                                        <td className="p-3 font-bold text-sky-700">{c.scheme || "RD"}</td>
                                        <td className="p-3 text-slate-600">
                                            {c.maturityDate
                                                ? new Date(c.maturityDate).toLocaleDateString("en-IN", { dateStyle: "medium" })
                                                : "-"}
                                        </td>
                                        <td className="p-3">
                                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px] border border-amber-200">
                                                {c.maturityAlertLabel}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right">
                                            <button
                                                onClick={() => router.push(`/admin/customers/detail?phone=${encodeURIComponent(c.phone)}`)}
                                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[11px] cursor-pointer"
                                            >
                                                View Ledger
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* CHARTS CONTAINER */}
            {!loading && customers.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Status Ratio */}
                    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)] flex flex-col justify-between">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase">Scheme Status Ratio</h2>
                            <p className="text-xs text-slate-400 mt-1">Breakdown of active vs matured investments.</p>
                        </div>
                        <div className="h-56 mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                                    <Tooltip 
                                        cursor={{ fill: "transparent" }}
                                        contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9" }}
                                        labelStyle={{ fontWeight: "bold", fontSize: "10px", color: "#334155" }}
                                    />
                                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Top Portfolios */}
                    <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)] flex flex-col justify-between">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase">Top 5 Savings Accounts</h2>
                            <p className="text-xs text-slate-400 mt-1">Highest total saved balances across schemes.</p>
                        </div>
                        <div className="h-56 mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topPortfolios} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9" }}
                                        labelStyle={{ fontWeight: "bold", fontSize: "11px", color: "#334155" }}
                                    />
                                    <Bar dataKey="Amount" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Newly Registered Users (Customer Request: "kon kon se naye users ne register kia hai profile me vo dikhaywe") */}
                    <div className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                        <div className="mb-4">
                            <h2 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase">New User Registrations</h2>
                            <p className="text-xs text-slate-400 mt-1">Newly created customer profiles online.</p>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                                        <th className="p-3">Customer Name</th>
                                        <th className="p-3">Mobile Contact</th>
                                        <th className="p-3">Email Address</th>
                                        <th className="p-3">Linked Accounts</th>
                                        <th className="p-3">Registration Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {newestRegisteredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-4 text-center text-slate-400 italic">No registered profiles yet.</td>
                                        </tr>
                                    ) : (
                                        newestRegisteredUsers.map((user) => (
                                            <tr key={user._id} className="hover:bg-slate-50/50 transition">
                                                <td className="p-3 font-bold text-slate-800">{user.name}</td>
                                                <td className="p-3 text-slate-600 font-semibold">{user.phone}</td>
                                                <td className="p-3 text-slate-400 font-medium">{user.email}</td>
                                                <td className="p-3">
                                                    <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-bold border border-blue-100 text-[10px]">
                                                        {user.linkedAccountsCount} linked
                                                    </span>
                                                </td>
                                                <td className="p-3 text-slate-500 font-medium">
                                                    {new Date(user.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}

type StatCardProps = {
    title: string;
    value: string | number;
    subtitle: string;
    icon: string;
    colorClass: string;
};
function StatCard({ title, value, subtitle, icon, colorClass }: StatCardProps) {
    return (
        <div className={`p-5 rounded-2xl border bg-white shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between`}>
            <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-relaxed">{title}</span>
                <span className={`text-sm p-1.5 rounded-lg border ${colorClass}`}>{icon}</span>
            </div>
            
            <div className="mt-4">
                <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    {value}
                </p>
                <p className="text-[10px] font-bold text-slate-400 mt-1">
                    {subtitle}
                </p>
            </div>
        </div>
    );
}
