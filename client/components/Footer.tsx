"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import { useSettings, formatTelHref } from "@/lib/settings";
import { openExternalUrl } from "@/lib/capacitor";

type LegalTab = "privacy" | "terms" | "cookie" | "data" | "refund";

export default function Footer() {
    const { t } = useTranslation();
    const { settings } = useSettings();
    const [activeModal, setActiveModal] = useState<LegalTab | null>(null);

    const scrollToServices = () => {
        const el = document.getElementById("services");
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };

    const legalTabs: { id: LegalTab; labelKey: string }[] = [
        { id: "privacy", labelKey: "footer.privacyPolicy" },
        { id: "terms", labelKey: "footer.termsAndConditions" },
        { id: "cookie", labelKey: "footer.cookiePolicy" },
        { id: "data", labelKey: "footer.dataUsagePolicy" },
        { id: "refund", labelKey: "footer.refundPolicy" },
    ];

    const getLegalContent = (tab: LegalTab) => {
        switch (tab) {
            case "privacy":
                return (
                    <div className="space-y-4">
                        <p>{t("footer.privacyText1")}</p>
                        <p>{t("footer.privacyText2")}</p>
                        <p>{t("footer.privacyText3")}</p>
                        <p>{t("footer.privacyText4")}</p>
                    </div>
                );
            case "terms":
                return (
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                        <p>{t("footer.termsText1")}</p>
                        <p>{t("footer.termsText2")}</p>
                        <p>{t("footer.termsText3")}</p>
                        <p>{t("footer.termsText4")}</p>
                    </div>
                );
            case "cookie":
                return (
                    <div className="space-y-4">
                        <p>{t("footer.cookieText1")}</p>
                        <p>{t("footer.cookieText2")}</p>
                    </div>
                );
            case "data":
                return (
                    <div className="space-y-4">
                        <p>{t("footer.dataText1")}</p>
                        <p>{t("footer.dataText2")}</p>
                    </div>
                );
            case "refund":
                return (
                    <div className="space-y-4">
                        <p>{t("footer.refundText1")}</p>
                        <p>{t("footer.refundText2")}</p>
                    </div>
                );
        }
    };

    return (
        <footer className="bg-gradient-to-b from-slate-900 to-slate-950 text-slate-400 pt-16 pb-8 px-6 border-t border-slate-800 relative">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">

                {/* 🔹 COLUMN 1: BRAND IDENTITY */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-1 shrink-0 rounded bg-amber-500/10 border border-amber-500/20">
                            <Image
                                src="/india-post.png"
                                width={38}
                                height={38}
                                alt="India Post logo"
                                className="w-[38px] h-[38px] object-contain brightness-110 drop-shadow-md"
                            />
                        </div>
                        <h2 className="font-extrabold text-xl text-white tracking-tight">
                            {t("navbar.brandTitle")}
                        </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                        {t("footer.brandSub")}
                    </p>
                </div>

                {/* 🔹 COLUMN 2: QUICK NAVIGATION */}
                <div>
                    <h3 className="text-white font-bold mb-4 text-sm tracking-wider uppercase text-slate-350">
                        {t("footer.servicesTitle")}
                    </h3>
                    <ul className="space-y-2.5 text-xs">
                        <li onClick={scrollToServices} className="hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 group">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/65 group-hover:bg-amber-400 transition-colors" /> Recurring Deposit (RD)
                        </li>
                        <li onClick={scrollToServices} className="hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 group">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/65 group-hover:bg-amber-400 transition-colors" /> Monthly Income Scheme (MIS)
                        </li>
                        <li onClick={scrollToServices} className="hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 group">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/65 group-hover:bg-amber-400 transition-colors" /> Public Provident Fund (PPF)
                        </li>
                        <li onClick={scrollToServices} className="hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 group">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/65 group-hover:bg-amber-400 transition-colors" /> Sukanya Samriddhi Yojana (SSY)
                        </li>
                    </ul>
                </div>

                {/* 🔹 COLUMN 3: CONTACT DETAILS */}
                <div>
                    <h3 className="text-white font-bold mb-4 text-sm tracking-wider uppercase text-slate-350">
                        {t("footer.visitOffice")}
                    </h3>
                    <div className="space-y-3 text-xs leading-relaxed">
                        <p className="flex items-start gap-2.5">
                            <span className="text-base text-amber-500">📍</span>
                            <span>{settings.officeAddress}</span>
                        </p>
                        <p className="flex items-center gap-2.5 font-bold text-amber-400 hover:text-amber-300 transition-colors">
                            <span className="text-base">📞</span>
                            <a href={formatTelHref(settings.contactPhone)} className="hover:underline">{settings.contactPhone}</a>
                        </p>
                        <p className="flex items-center gap-2.5">
                            <span className="text-base text-slate-550">⏰</span> {settings.officeTimings}
                        </p>
                    </div>
                </div>

                {/* 🔹 COLUMN 4: TRUST BADGE */}
                <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md shadow-inner flex flex-col justify-between">
                    <div>
                        <h4 className="text-white font-bold text-xs italic text-amber-400">{t("footer.trustQuote")}</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed mt-2">
                            {t("footer.trustDesc")}
                        </p>
                    </div>
                    <button 
                        onClick={() => openExternalUrl(`https://maps.google.com/?q=${encodeURIComponent(settings.officeAddress)}`)}
                        className="mt-4 w-full py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700/60 hover:border-slate-600 rounded-xl text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer"
                    >
                        {t("footer.directionsBtn")}
                    </button>
                </div>
            </div>

            {/* 🔻 BOTTOM BAR */}
            <div className="max-w-7xl mx-auto border-t border-slate-800/60 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 text-center sm:text-left">
                <div className="space-y-1">
                    <p>© {new Date().getFullYear()} {t("footer.bottomText")}</p>
                    <p className="text-slate-400">Made with love -Kedar Durugade</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                    {legalTabs.map((tab) => (
                        <span 
                            key={tab.id}
                            onClick={() => setActiveModal(tab.id)} 
                            className="hover:text-slate-350 cursor-pointer transition-colors"
                        >
                            {t(tab.labelKey)}
                        </span>
                    ))}
                </div>
            </div>

            {/* 🛡️ SECURITY & LEGAL MODALS */}
            <AnimatePresence>
                {activeModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-slate-900 border border-slate-800 rounded-3xl p-7 max-w-2xl w-full relative shadow-2xl text-slate-300"
                        >
                            <button 
                                onClick={() => setActiveModal(null)}
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors text-sm font-extrabold cursor-pointer z-10"
                            >
                                ✕
                            </button>

                            <div className="flex flex-col md:flex-row gap-6">
                                {/* Sidebar Tabs */}
                                <div className="md:w-1/3 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 border-b md:border-b-0 md:border-r border-slate-800 pr-0 md:pr-4 shrink-0">
                                    <div className="hidden md:block text-[9px] font-black tracking-widest text-slate-500 uppercase mb-3">
                                        {t("footer.legalHeader")}
                                    </div>
                                    {legalTabs.map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveModal(tab.id)}
                                            className={`text-left px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                                activeModal === tab.id
                                                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/25"
                                                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                                            }`}
                                        >
                                            {t(tab.labelKey)}
                                        </button>
                                    ))}
                                </div>

                                {/* Content Panel */}
                                <div className="flex-1 min-h-[300px] flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-2.5 py-0.75 rounded-full border border-amber-500/20">
                                                {t("footer.trustQuote")}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-extrabold text-white mb-4 tracking-tight">
                                            {t(legalTabs.find(t => t.id === activeModal)?.labelKey || "")}
                                        </h3>
                                        <div className="text-xs leading-relaxed text-slate-400">
                                            {getLegalContent(activeModal)}
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-4 border-t border-slate-800/80 flex justify-end">
                                        <button 
                                            onClick={() => setActiveModal(null)}
                                            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-amber-500/10 active:scale-95"
                                        >
                                            {t("footer.acknowledgementBtn")}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </footer>
    );
}