"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiUrl } from "@/lib/api";

export type FineType = "percentage" | "fixed" | "none";

export type RdTypeConfig = {
  code: string;
  name: string;
  fineType: FineType;
  fineValue: number;
  defaultDurationMonths?: number;
  active?: boolean;
};

export type PortalSettings = {
  agentName: string;
  agentPhoto: string;
  agentId: string;
  agentRoleLabel: string;
  agentYears: string;
  agentExperienceTitle: string;
  agentQuote: string;
  officeTimings: string;
  contactPhone: string;
  officeAddress: string;
  collectors: string[];
  upiAccounts: string[];
  rdTypes: RdTypeConfig[];
};

export const DEFAULT_SETTINGS: PortalSettings = {
  agentName: "Manoj Kumar Mishra",
  agentPhoto: "/father.jpg",
  agentId: "MIG -0008153",
  agentRoleLabel: "Authorized India Post Agent",
  agentYears: "20+",
  agentExperienceTitle: "Over 20 Years of Trusted Service",
  agentQuote:
    '"My duty as your post office agent is to keep your savings safe and growing. For over 20 years, I have helped families save money, handle all paperwork, and collect monthly deposits from their doorstep."',
  officeTimings: "Mon - Sat: 10:00 AM - 4:00 PM",
  contactPhone: "+91 9451143203",
  officeAddress: "Head Post Office, Pratapgarh, Uttar Pradesh, 230001",
  collectors: ["Manoj Mishra", "Namrata", "Vaibhav"],
  upiAccounts: ["Primary UPI", "GPay", "PhonePe", "Paytm"],
  rdTypes: [
    { code: "RD", name: "Post RD", fineType: "percentage", fineValue: 1, defaultDurationMonths: 60, active: true },
    { code: "SSY", name: "Sukanya Yojana", fineType: "fixed", fineValue: 50, defaultDurationMonths: 180, active: true },
    { code: "MIS", name: "Monthly Income Scheme", fineType: "percentage", fineValue: 1, defaultDurationMonths: 60, active: true },
    { code: "FD", name: "Fixed Deposit (TD)", fineType: "none", fineValue: 0, defaultDurationMonths: 60, active: true },
  ],
};

export function normalizePhoneDigits(rawPhone?: string | null): string {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function formatTelHref(rawPhone?: string | null): string {
  const cleaned = String(rawPhone || "").trim().replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "tel:+919451143203";
}

export function formatWhatsAppUrl(rawPhone?: string | null, message?: string): string {
  const digits = normalizePhoneDigits(rawPhone) || "919451143203";
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function getMaturityAlertInfo(maturityDate?: string | null, status?: string) {
  if (!maturityDate || status === "Completed") {
    return {
      daysToMaturity: null as number | null,
      isMaturingSoon: false,
      isMaturityReached: false,
      maturityAlertLabel: "",
    };
  }

  const mat = new Date(maturityDate);
  if (Number.isNaN(mat.getTime())) {
    return {
      daysToMaturity: null as number | null,
      isMaturingSoon: false,
      isMaturityReached: false,
      maturityAlertLabel: "",
    };
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const matUtc = Date.UTC(mat.getUTCFullYear(), mat.getUTCMonth(), mat.getUTCDate());
  const daysToMaturity = Math.ceil((matUtc - todayUtc) / (1000 * 60 * 60 * 24));

  const isMaturingSoon = daysToMaturity >= 0 && daysToMaturity <= 62;
  const isMaturityReached = daysToMaturity < 0;

  let maturityAlertLabel = "";
  if (isMaturityReached) {
    maturityAlertLabel = "Maturity Reached";
  } else if (isMaturingSoon) {
    maturityAlertLabel =
      daysToMaturity === 0 ? "Matures Today" : `Matures in ${daysToMaturity}d`;
  }

  return {
    daysToMaturity,
    isMaturingSoon,
    isMaturityReached,
    maturityAlertLabel,
  };
}

export function findRdType(scheme: string | undefined, rdTypes: RdTypeConfig[]): RdTypeConfig {
  const list = rdTypes.length > 0 ? rdTypes : DEFAULT_SETTINGS.rdTypes;
  const target = String(scheme || "RD").trim().toLowerCase();
  return (
    list.find(
      (r) =>
        r.code.trim().toLowerCase() === target ||
        r.name.trim().toLowerCase() === target
    ) || list[0]
  );
}

export function computeDynamicFine(
  monthlyAmount: number,
  overdueMonths: number,
  scheme: string | undefined,
  rdTypes: RdTypeConfig[]
) {
  const cfg = findRdType(scheme, rdTypes);
  let finePerMonth = 0;
  if (cfg.fineType === "fixed") {
    finePerMonth = Math.max(0, Math.round(Number(cfg.fineValue || 0)));
  } else if (cfg.fineType === "percentage") {
    finePerMonth = Math.max(0, Math.round(Number(monthlyAmount || 0) * (Number(cfg.fineValue || 0) / 100)));
  }

  const totalFine = overdueMonths > 0 ? finePerMonth * overdueMonths : 0;
  const fineRuleLabel =
    cfg.fineType === "fixed" && cfg.fineValue > 0
      ? `₹${cfg.fineValue}/month`
      : cfg.fineType === "percentage" && cfg.fineValue > 0
      ? `${cfg.fineValue}%/month`
      : "No fine";

  return {
    schemeCode: cfg.code,
    schemeName: cfg.name,
    fineType: cfg.fineType,
    fineValue: cfg.fineValue,
    finePerMonth,
    totalFine,
    fineRuleLabel,
  };
}

type SettingsContextType = {
  settings: PortalSettings;
  loaded: boolean;
  refreshSettings: () => Promise<void>;
  applySettings: (next: PortalSettings) => void;
};

const SettingsContext = createContext<SettingsContextType>({
  settings: DEFAULT_SETTINGS,
  loaded: false,
  refreshSettings: async () => {},
  applySettings: () => {},
});

const STORAGE_KEY = "portalSettingsCache";

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PortalSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const applySettings = useCallback((next: PortalSettings) => {
    const normalized: PortalSettings = {
      agentName: next?.agentName?.trim() || DEFAULT_SETTINGS.agentName,
      agentPhoto: next?.agentPhoto?.trim() || DEFAULT_SETTINGS.agentPhoto,
      agentId: next?.agentId?.trim() || DEFAULT_SETTINGS.agentId,
      agentRoleLabel: next?.agentRoleLabel?.trim() || DEFAULT_SETTINGS.agentRoleLabel,
      agentYears: next?.agentYears?.trim() || DEFAULT_SETTINGS.agentYears,
      agentExperienceTitle: next?.agentExperienceTitle?.trim() || DEFAULT_SETTINGS.agentExperienceTitle,
      agentQuote: next?.agentQuote?.trim() || DEFAULT_SETTINGS.agentQuote,
      officeTimings: next?.officeTimings?.trim() || DEFAULT_SETTINGS.officeTimings,
      contactPhone: next?.contactPhone?.trim() || DEFAULT_SETTINGS.contactPhone,
      officeAddress: next?.officeAddress?.trim() || DEFAULT_SETTINGS.officeAddress,
      collectors: Array.isArray(next?.collectors) ? next.collectors : DEFAULT_SETTINGS.collectors,
      upiAccounts: Array.isArray(next?.upiAccounts) ? next.upiAccounts : DEFAULT_SETTINGS.upiAccounts,
      rdTypes: Array.isArray(next?.rdTypes) && next.rdTypes.length > 0 ? next.rdTypes : DEFAULT_SETTINGS.rdTypes,
    };
    setSettings(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {}
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch(apiUrl("/api/settings"), { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json?.data) {
        applySettings(json.data);
      }
    } catch {
      // Fall back cleanly to cached/default settings
    } finally {
      setLoaded(true);
    }
  }, [applySettings]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.agentName) {
            setSettings({
              agentName: parsed.agentName,
              agentPhoto: parsed.agentPhoto || DEFAULT_SETTINGS.agentPhoto,
              agentId: parsed.agentId || DEFAULT_SETTINGS.agentId,
              agentRoleLabel: parsed.agentRoleLabel || DEFAULT_SETTINGS.agentRoleLabel,
              agentYears: parsed.agentYears || DEFAULT_SETTINGS.agentYears,
              agentExperienceTitle: parsed.agentExperienceTitle || DEFAULT_SETTINGS.agentExperienceTitle,
              agentQuote: parsed.agentQuote || DEFAULT_SETTINGS.agentQuote,
              officeTimings: parsed.officeTimings || DEFAULT_SETTINGS.officeTimings,
              contactPhone: parsed.contactPhone || DEFAULT_SETTINGS.contactPhone,
              officeAddress: parsed.officeAddress || DEFAULT_SETTINGS.officeAddress,
              collectors: Array.isArray(parsed.collectors) ? parsed.collectors : DEFAULT_SETTINGS.collectors,
              upiAccounts: Array.isArray(parsed.upiAccounts) ? parsed.upiAccounts : DEFAULT_SETTINGS.upiAccounts,
              rdTypes: Array.isArray(parsed.rdTypes) && parsed.rdTypes.length > 0 ? parsed.rdTypes : DEFAULT_SETTINGS.rdTypes,
            });
          }
        }
      } catch {}
      refreshSettings();
    });
    return () => {
      active = false;
    };
  }, [refreshSettings]);

  useEffect(() => {
    if (typeof document !== "undefined" && settings.agentName) {
      document.title = `${settings.agentName} | Authorized India Post Agent`;
    }
  }, [settings.agentName]);

  return (
    <SettingsContext.Provider value={{ settings, loaded, refreshSettings, applySettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
