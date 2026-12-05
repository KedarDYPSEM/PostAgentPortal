const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getGlobalSettings } = require("../utils/settingsHelper");

// Public settings endpoint (agent name, RD types, fine rules, collectors, UPI accounts)
router.get("/", async (req, res) => {
  try {
    const settings = await getGlobalSettings();
    res.json({
      success: true,
      data: settings,
    });
  } catch (err) {
    console.error("Settings fetch error:", err);
    res.status(500).json({ success: false, message: "Failed to load settings" });
  }
});

// Admin-only settings update
router.put("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access Denied: Admin role required" });
    }

    const settings = await getGlobalSettings();
    const {
      agentName,
      agentPhoto,
      agentId,
      agentRoleLabel,
      agentYears,
      agentExperienceTitle,
      agentQuote,
      officeTimings,
      contactPhone,
      officeAddress,
      collectors,
      upiAccounts,
      rdTypes,
    } = req.body;

    if (typeof agentName === "string" && agentName.trim()) {
      settings.agentName = agentName.trim();
    }

    if (typeof agentPhoto === "string") {
      settings.agentPhoto = agentPhoto.trim() || "/father.jpg";
    }

    if (typeof agentId === "string" && agentId.trim()) {
      settings.agentId = agentId.trim();
    }

    if (typeof agentRoleLabel === "string" && agentRoleLabel.trim()) {
      settings.agentRoleLabel = agentRoleLabel.trim();
    }

    if (typeof agentYears === "string" && agentYears.trim()) {
      settings.agentYears = agentYears.trim();
    }

    if (typeof agentExperienceTitle === "string" && agentExperienceTitle.trim()) {
      settings.agentExperienceTitle = agentExperienceTitle.trim();
    }

    if (typeof agentQuote === "string" && agentQuote.trim()) {
      settings.agentQuote = agentQuote.trim();
    }

    if (typeof officeTimings === "string" && officeTimings.trim()) {
      settings.officeTimings = officeTimings.trim();
    }

    if (typeof contactPhone === "string" && contactPhone.trim()) {
      settings.contactPhone = contactPhone.trim();
    }

    if (typeof officeAddress === "string" && officeAddress.trim()) {
      settings.officeAddress = officeAddress.trim();
    }

    if (Array.isArray(collectors)) {
      settings.collectors = Array.from(
        new Set(
          collectors
            .map((c) => String(c || "").trim())
            .filter(Boolean)
        )
      );
    }

    if (Array.isArray(upiAccounts)) {
      settings.upiAccounts = Array.from(
        new Set(
          upiAccounts
            .map((u) => String(u || "").trim())
            .filter(Boolean)
        )
      );
    }

    if (Array.isArray(rdTypes) && rdTypes.length > 0) {
      const seenCodes = new Set();
      const normalizedTypes = [];

      for (const item of rdTypes) {
        const name = String(item?.name || "").trim();
        const rawCode = String(item?.code || name)
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, "");

        if (!name || !rawCode || seenCodes.has(rawCode)) continue;
        seenCodes.add(rawCode);

        const fineType = ["percentage", "fixed", "none"].includes(item?.fineType)
          ? item.fineType
          : "percentage";
        const fineValue = Math.max(0, Number(item?.fineValue ?? 0) || 0);
        const defaultDurationMonths = Math.max(1, Number(item?.defaultDurationMonths ?? 60) || 60);

        normalizedTypes.push({
          code: rawCode,
          name,
          fineType,
          fineValue,
          defaultDurationMonths,
          active: item?.active !== false,
        });
      }

      if (normalizedTypes.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one valid RD / scheme type is required.",
        });
      }

      settings.rdTypes = normalizedTypes;
    }

    await settings.save();

    res.json({
      success: true,
      data: settings,
    });
  } catch (err) {
    console.error("Settings update error:", err);
    res.status(500).json({ success: false, message: "Failed to update settings" });
  }
});

module.exports = router;
