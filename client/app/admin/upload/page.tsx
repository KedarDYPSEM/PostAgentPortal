"use client";

import { useState, useRef } from "react";
import { apiUrl } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { motion } from "framer-motion";

type UploadSummary = {
    inserted: number;
    updated: number;
    processed: number;
    valid: number;
};

export default function Upload() {
    const { settings } = useSettings();
    const [file, setFile] = useState<File | null>(null);
    const [pdfScheme, setPdfScheme] = useState("RD");
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [summary, setSummary] = useState<UploadSummary | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Import Mode: "incremental" (Excel/JSON) or "pdfOverwrite" (India Post PDF)
    const [importMode, setImportMode] = useState<"incremental" | "pdfOverwrite">("pdfOverwrite");

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0], importMode);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0], importMode);
        }
    };

    const validateAndSetFile = (selectedFile: File, mode: "incremental" | "pdfOverwrite") => {
        setErrorMessage("");
        setSummary(null);
        const name = selectedFile.name.toLowerCase();
        
        if (mode === "pdfOverwrite") {
            if (name.endsWith(".pdf")) {
                setFile(selectedFile);
            } else {
                setErrorMessage("Invalid file type. Please upload a PDF print document downloaded from the India Post agent portal.");
                setFile(null);
            }
        } else {
            if (name.endsWith(".json") || name.endsWith(".xlsx") || name.endsWith(".xls")) {
                setFile(selectedFile);
            } else {
                setErrorMessage("Unsupported file type. Please upload a JSON or Excel (.xlsx, .xls) spreadsheet.");
                setFile(null);
            }
        }
    };

    const handleModeChange = (mode: "incremental" | "pdfOverwrite") => {
        setImportMode(mode);
        setFile(null);
        setErrorMessage("");
        setSummary(null);
    };

    const upload = async () => {
        if (!file) {
            setErrorMessage("Please select a file to upload first.");
            return;
        }

        if (importMode === "pdfOverwrite") {
            const confirmReset = confirm("Warning: This operation will delete all current customer account ledger records in the database first, and then parse this PDF to populate the database. Registered user profiles and account mappings will NOT be deleted. Do you want to proceed?");
            if (!confirmReset) return;
        }

        const form = new FormData();
        form.append("file", file);
        if (importMode === "pdfOverwrite") {
            form.append("scheme", pdfScheme);
        }

        setUploading(true);
        setErrorMessage("");
        setSummary(null);

        const endpoint = importMode === "pdfOverwrite" ? "/api/import/pdf" : "/api/import";

        try {
            const token = localStorage.getItem("adminToken");
            const res = await fetch(apiUrl(endpoint), {
                method: "POST",
                headers: {
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
                body: form,
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                setErrorMessage(data.message || "File upload or data parsing failed.");
                return;
            }

            setSummary({
                inserted: data.inserted || 0,
                updated: data.updated || 0,
                processed: data.processed || 0,
                valid: data.valid || 0,
            });
            setFile(null);
        } catch (err) {
            console.error(err);
            setErrorMessage("Upload connection failed. Verify the server is running.");
        } finally {
            setUploading(false);
        }
    };

    const selectFileManually = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sync Customer Database</h1>
                <p className="text-xs text-slate-500 mt-1">
                    Synchronize your local ledger data by uploading Excel sheets or parsing official India Post account PDFs.
                </p>
            </div>

            {/* IMPORT MODE SELECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                <button
                    onClick={() => handleModeChange("pdfOverwrite")}
                    className={`flex flex-col items-start p-5 rounded-2xl border text-left transition duration-200 cursor-pointer ${
                        importMode === "pdfOverwrite"
                            ? "bg-blue-50/50 border-blue-500 shadow-md shadow-blue-500/5"
                            : "bg-white border-slate-200 hover:bg-slate-50/50"
                    }`}
                >
                    <span className="text-lg mb-2">📄</span>
                    <span className="text-xs font-bold text-slate-800">India Post PDF Import (Reset & Reload)</span>
                    <span className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                        Deletes old accounts and imports fresh records parsed directly from the official PDF. Safe for login profiles.
                    </span>
                </button>

                <button
                    onClick={() => handleModeChange("incremental")}
                    className={`flex flex-col items-start p-5 rounded-2xl border text-left transition duration-200 cursor-pointer ${
                        importMode === "incremental"
                            ? "bg-blue-50/50 border-blue-500 shadow-md shadow-blue-500/5"
                            : "bg-white border-slate-200 hover:bg-slate-50/50"
                    }`}
                >
                    <span className="text-lg mb-2">📊</span>
                    <span className="text-xs font-bold text-slate-800">Excel / JSON Update (Incremental)</span>
                    <span className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                        Upsert new and update existing accounts page-by-page. Does not clear your existing database.
                    </span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* UPLOADER CARD */}
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)] space-y-5">
                    {importMode === "pdfOverwrite" && (
                        <div className="space-y-3">
                            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-[10px] text-amber-700 font-bold leading-relaxed">
                                ⚠️ WARNING: Uploading a PDF will clear the database of all existing customer account listings (financial ledgers) first. Registered online customer profiles and their login PINs/credentials will NOT be deleted.
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3">
                                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider shrink-0">
                                    RD / Scheme Type for PDF:
                                </label>
                                <select
                                    value={pdfScheme}
                                    onChange={(e) => setPdfScheme(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                                >
                                    {settings.rdTypes.map((r) => (
                                        <option key={r.code} value={r.code}>
                                            {r.name} ({r.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Drag & Drop Zone */}
                    <div 
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={selectFileManually}
                        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center min-h-60 ${
                            dragActive 
                                ? "border-blue-500 bg-blue-50/50" 
                                : file 
                                ? "border-emerald-400 bg-emerald-50/10" 
                                : "border-slate-200 hover:border-slate-350 hover:bg-slate-50/30"
                        }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={
                                importMode === "pdfOverwrite"
                                    ? ".pdf,application/pdf"
                                    : ".json,.xlsx,.xls,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                            }
                            onChange={handleFileChange}
                            className="hidden"
                            disabled={uploading}
                        />

                        <div className="text-3xl p-3 bg-slate-50 border border-slate-100 rounded-xl mb-4">
                            {file ? "📄" : "📥"}
                        </div>

                        {file ? (
                            <div>
                                <p className="text-xs font-bold text-slate-800">{file.name}</p>
                                <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wide">
                                    {(file.size / 1024).toFixed(1)} KB • Ready to Import
                                </p>
                            </div>
                        ) : (
                            <div>
                                <p className="text-xs font-bold text-slate-700">
                                    Drag & Drop your {importMode === "pdfOverwrite" ? "India Post PDF" : "spreadsheet"} here
                                </p>
                                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                                    or click to browse files from your computer.<br />
                                    Supports {importMode === "pdfOverwrite" ? ".pdf files" : ".xlsx, .xls, and .json"}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={upload}
                            disabled={uploading || !file}
                            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition disabled:opacity-60 flex items-center gap-2 cursor-pointer"
                        >
                            {uploading ? (
                                <>
                                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Processing Import...
                                </>
                            ) : (
                                "Start Import"
                            )}
                        </button>

                        {file && !uploading && (
                            <button
                                onClick={() => setFile(null)}
                                className="px-4 py-2.5 text-xs text-slate-500 hover:text-slate-700 font-bold uppercase transition"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Feedback Messages */}
                    {errorMessage && (
                        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-xs font-semibold text-rose-600">
                            ⚠️ {errorMessage}
                        </div>
                    )}

                    {summary && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3"
                        >
                            <h3 className="text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                                <span>🎉</span> Sync Complete
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px] uppercase font-bold text-slate-500">
                                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100 text-center">
                                    <p className="text-slate-400">Processed</p>
                                    <p className="text-slate-800 font-extrabold text-sm mt-0.5">{summary.processed}</p>
                                </div>
                                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100 text-center">
                                    <p className="text-slate-400">Valid Rows</p>
                                    <p className="text-slate-800 font-extrabold text-sm mt-0.5">{summary.valid}</p>
                                </div>
                                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100 text-center">
                                    <p className="text-emerald-600">Created</p>
                                    <p className="text-emerald-700 font-extrabold text-sm mt-0.5">{summary.inserted}</p>
                                </div>
                                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100 text-center">
                                    <p className="text-blue-600">Updated</p>
                                    <p className="text-blue-700 font-extrabold text-sm mt-0.5">{summary.updated}</p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* GUIDELINES SIDEBAR */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-400 space-y-4">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">Schema Guidelines</span>
                    
                    {importMode === "pdfOverwrite" ? (
                        <>
                            <h3 className="text-white font-bold text-sm tracking-tight mt-1">India Post PDF Printout</h3>
                            <p className="text-[11px] leading-relaxed text-slate-400">
                                Download/Print the "Deposit Accounts List" from your India Post agent portal. The parser is trained to read the standard table format containing:
                            </p>
                            <ul className="text-[10px] space-y-2 text-slate-300 pl-4 list-disc font-medium">
                                <li><strong>Select Serial Number</strong> (e.g. 1, 2)</li>
                                <li><strong>12-digit Account Number</strong></li>
                                <li><strong>Account Holder Name</strong></li>
                                <li><strong>Denomination</strong> (e.g. 1,000.00 Cr.)</li>
                                <li><strong>Month Paid Upto</strong> (e.g. 60)</li>
                                <li><strong>Next RD Installment Due Date</strong> (optional)</li>
                            </ul>
                        </>
                    ) : (
                        <>
                            <h3 className="text-white font-bold text-sm tracking-tight mt-1">Required Excel Headers</h3>
                            <p className="text-[11px] leading-relaxed text-slate-400">
                                Excel columns or JSON keys should match these standard headers:
                            </p>
                            <div className="space-y-2 text-[10px] font-medium leading-relaxed divide-y divide-slate-800">
                                <div className="pt-2">
                                    <span className="text-white font-bold block mb-0.5">1. Account / Phone</span>
                                    <code className="text-amber-400 font-bold block mt-0.5 bg-slate-800 p-1.5 rounded">accountNo, account, phone, mobile</code>
                                </div>
                                <div className="pt-2">
                                    <span className="text-white font-bold block mb-0.5">2. Holder Name</span>
                                    <code className="text-amber-400 font-bold block mt-0.5 bg-slate-800 p-1.5 rounded">name, customerName, holderName</code>
                                </div>
                                <div className="pt-2">
                                    <span className="text-white font-bold block mb-0.5">3. Monthly Installment</span>
                                    <code className="text-amber-400 font-bold block mt-0.5 bg-slate-800 p-1.5 rounded">amount, monthlyAmount, deposit</code>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
