const Settings = require("../models/Settings");

const DEFAULT_RD_TYPES = [
  {
    code: "RD",
    name: "Post RD",
    fineType: "percentage",
    fineValue: 1,
    defaultDurationMonths: 60,
    active: true,
  },
  {
    code: "SSY",
    name: "Sukanya Yojana",
    fineType: "fixed",
    fineValue: 50,
    defaultDurationMonths: 180,
    active: true,
  },
  {
    code: "MIS",
    name: "Monthly Income Scheme",
    fineType: "percentage",
    fineValue: 1,
    defaultDurationMonths: 60,
    active: true,
  },
  {
    code: "FD",
    name: "Fixed Deposit (TD)",
    fineType: "none",
    fineValue: 0,
    defaultDurationMonths: 60,
    active: true,
  },
];

async function getGlobalSettings() {
  let doc = await Settings.findOne({ key: "global" });
  if (!doc) {
    doc = await Settings.create({
      key: "global",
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
      rdTypes: DEFAULT_RD_TYPES,
    });
  }
  return doc;
}

function findRdTypeConfig(schemeCodeOrName, rdTypes = DEFAULT_RD_TYPES) {
  const list = Array.isArray(rdTypes) && rdTypes.length > 0 ? rdTypes : DEFAULT_RD_TYPES;
  const target = String(schemeCodeOrName || "RD").trim().toLowerCase();
  return (
    list.find(
      (item) =>
        String(item.code || "").trim().toLowerCase() === target ||
        String(item.name || "").trim().toLowerCase() === target
    ) || list[0]
  );
}

function calculateCustomerFine(customer, settings) {
  const rdTypes = settings?.rdTypes || DEFAULT_RD_TYPES;
  const typeConfig = findRdTypeConfig(customer?.scheme, rdTypes);

  let overdueMonths = 0;
  let isOverdue = false;

  if (customer?.dueDate && customer?.status !== "Completed") {
    const today = new Date();
    const due = new Date(customer.dueDate);
    if (!Number.isNaN(due.getTime())) {
      const yearDiff = today.getFullYear() - due.getFullYear();
      const monthDiff = today.getMonth() - due.getMonth();
      const diffMonths = yearDiff * 12 + monthDiff;
      if (diffMonths > 0) {
        isOverdue = true;
        overdueMonths = diffMonths;
      }
    }
  }

  const fineType = typeConfig?.fineType || "percentage";
  const fineValue = Number(typeConfig?.fineValue ?? 1);
  const monthlyAmount = Number(customer?.monthlyAmount || 0);

  let finePerMonth = 0;
  if (fineType === "fixed") {
    finePerMonth = Math.max(0, Math.round(fineValue));
  } else if (fineType === "percentage") {
    finePerMonth = Math.max(0, Math.round(monthlyAmount * (fineValue / 100)));
  } else {
    finePerMonth = 0;
  }

  const calculatedFine = isOverdue ? finePerMonth * overdueMonths : 0;

  let fineRuleLabel = "No fine";
  if (fineType === "fixed" && fineValue > 0) {
    fineRuleLabel = `₹${fineValue}/month`;
  } else if (fineType === "percentage" && fineValue > 0) {
    fineRuleLabel = `${fineValue}%/month`;
  }

  return {
    isOverdue,
    overdueMonths,
    finePerMonth,
    calculatedFine,
    fineType,
    fineValue,
    fineRuleLabel,
    schemeCode: typeConfig?.code || customer?.scheme || "RD",
    schemeName: typeConfig?.name || customer?.scheme || "Post RD",
  };
}

module.exports = {
  DEFAULT_RD_TYPES,
  getGlobalSettings,
  findRdTypeConfig,
  calculateCustomerFine,
};
