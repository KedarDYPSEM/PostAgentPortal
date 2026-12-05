"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import { motion } from "framer-motion";

type Feedback = {
    _id: string;
    rating: number;
    message: string;
    createdAt: string;
    user?: {
        name?: string;
        phone?: string;
        email?: string;
    };
};

export default function FeedbackModerationPage() {
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const fetchFeedbacks = async () => {
        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl("/api/admin/control/feedback"), {
                headers: {
                    Authorization: `Bearer ${token || ""}`
                }
            });
            if (!res.ok) throw new Error("Failed to fetch feedback logs");
            const data = await res.json();
            setFeedbacks(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Failed to load feedback logs.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const handleDeleteFeedback = async (id: string) => {
        if (!confirm("Are you sure you want to delete this customer feedback review? It will be permanently removed from the website.")) {
            return;
        }

        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(`/api/admin/control/feedback/${id}`), {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token || ""}`
                }
            });
            if (res.ok) {
                setSuccessMessage("Feedback deleted successfully!");
                fetchFeedbacks();
                setTimeout(() => setSuccessMessage(""), 4000);
            } else {
                alert("Failed to delete feedback.");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server.");
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Feedback & Review Moderation
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                    Moderate client reviews, delete inappropriate posts, and monitor customer satisfaction ratings.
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

            {/* RATINGS STATS OVERVIEW */}
            {!loading && feedbacks.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Reviews</span>
                        <h3 className="text-2xl font-extrabold text-slate-800 mt-2">{feedbacks.length}</h3>
                    </div>
                    <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average Rating</span>
                        <h3 className="text-2xl font-extrabold text-amber-500 mt-2">
                            ★ {(feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length).toFixed(1)} / 5.0
                        </h3>
                    </div>
                    <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">India Post Rating</span>
                        <h3 className="text-2xl font-extrabold text-emerald-600 mt-2">100% Verified</h3>
                    </div>
                </div>
            )}

            {/* FEEDBACK LIST */}
            <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[600px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                <th className="p-4 text-left">Customer Details</th>
                                <th className="p-4 text-left">Rating</th>
                                <th className="p-4 text-left">Message Feedback</th>
                                <th className="p-4 text-left">Date Published</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-10 text-center text-slate-400 font-semibold">
                                        Loading feedbacks and ratings logs...
                                    </td>
                                </tr>
                            ) : feedbacks.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-10 text-center text-slate-400 font-semibold">
                                        No customer feedback reviews recorded.
                                    </td>
                                </tr>
                            ) : (
                                feedbacks.map((feedback) => (
                                    <tr key={feedback._id} className="hover:bg-slate-50/50 transition">
                                        <td className="p-4">
                                            <div>
                                                <p className="font-bold text-slate-800">{feedback.user?.name || "Anonymous"}</p>
                                                <p className="text-[10px] text-slate-400 font-medium">{feedback.user?.phone || "-"}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-amber-500 font-bold text-sm">
                                                {"★".repeat(feedback.rating || 5)}
                                                {"☆".repeat(5 - (feedback.rating || 5))}
                                            </span>
                                        </td>
                                        <td className="p-4 max-w-xs break-words text-slate-750 font-medium">
                                            &ldquo;{feedback.message}&rdquo;
                                        </td>
                                        <td className="p-4 text-slate-550">
                                            {new Date(feedback.createdAt).toLocaleDateString("en-IN", {
                                                dateStyle: "medium"
                                            })}
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                onClick={() => handleDeleteFeedback(feedback._id)}
                                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg border border-rose-200 transition cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
