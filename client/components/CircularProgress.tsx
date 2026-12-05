"use client";

import { motion } from "framer-motion";

type CircularProgressProps = {
    value: number;
    max: number;
    size?: number;
    strokeWidth?: number;
};

export default function CircularProgress({ 
    value, 
    max, 
    size = 160, 
    strokeWidth = 10 
}: CircularProgressProps) {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex flex-col items-center justify-center">
            <svg height={size} width={size} className="transform -rotate-90 drop-shadow-[0_4px_10px_rgba(37,99,235,0.06)]">
                <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                </defs>
                
                {/* Background Track */}
                <circle
                    stroke="#f1f5f9"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />

                {/* Active Progress Circle */}
                <motion.circle
                    stroke="url(#progressGradient)"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    strokeLinecap="round"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
            </svg>

            {/* Inner Content Text */}
            <div className="absolute flex flex-col items-center justify-center">
                <motion.span 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="text-2xl font-extrabold text-slate-800 tracking-tight"
                >
                    {Math.round(percentage)}%
                </motion.span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    {value} / {max} Mo
                </span>
            </div>
        </div>
    );
}