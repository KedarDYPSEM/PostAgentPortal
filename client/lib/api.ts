import { Capacitor } from "@capacitor/core";

const ENV_API_URL = process.env.NEXT_PUBLIC_API_URL;

export const API_URL = ENV_API_URL || "http://localhost:5000";

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const override = localStorage.getItem("customApiUrl");
    if (override && override.trim()) {
      return override.trim().replace(/\/+$/, "");
    }
    if (!ENV_API_URL && Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
      // Android emulator host loopback alias when no NEXT_PUBLIC_API_URL is configured
      return "http://10.0.2.2:5000";
    }
  }
  return API_URL.replace(/\/+$/, "");
}

export function apiUrl(path: string) {
  return `${getApiBaseUrl()}${path}`;
}
