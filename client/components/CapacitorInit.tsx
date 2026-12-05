"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";

export default function CapacitorInit() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let backButtonHandle: { remove: () => Promise<void> } | null = null;

    const setupNative = async () => {
      try {
        const { StatusBar, Style } = await import("@capacitor/status-bar");
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.setStyle({ style: Style.Light });
        await StatusBar.setBackgroundColor({ color: "#FFFFFF" });
      } catch {
        // Ignore if StatusBar plugin is unavailable
      }

      try {
        const { App } = await import("@capacitor/app");
        backButtonHandle = await App.addListener("backButton", ({ canGoBack }) => {
          const path = window.location.pathname.replace(/\/+$/, "") || "/";
          if (canGoBack && path !== "/") {
            window.history.back();
          } else {
            App.exitApp();
          }
        });
      } catch {
        // Ignore if App plugin is unavailable
      }
    };

    setupNative();

    return () => {
      if (backButtonHandle) {
        backButtonHandle.remove().catch(() => {});
      }
    };
  }, []);

  return null;
}
