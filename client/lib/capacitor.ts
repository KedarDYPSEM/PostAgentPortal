"use client";

import { Capacitor } from "@capacitor/core";

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function openExternalUrl(url: string, target: "_blank" | "_self" = "_blank"): void {
  if (typeof window === "undefined") return;

  // tel: / mailto: links should navigate directly so Android WebView dispatches the native dialer/mail intent
  if (url.startsWith("tel:") || url.startsWith("mailto:")) {
    window.location.href = url;
    return;
  }

  window.open(url, target, "noopener,noreferrer");
}

export async function shareOrDownloadBase64File(
  fileName: string,
  base64Data: string
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  const [{ Filesystem, Directory }, { Share }] = await Promise.all([
    import("@capacitor/filesystem"),
    import("@capacitor/share"),
  ]);

  const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;

  const saved = await Filesystem.writeFile({
    path: fileName,
    data: cleanBase64,
    directory: Directory.Cache,
    recursive: true,
  });

  await Share.share({
    title: fileName,
    files: [saved.uri],
  });

  return true;
}
