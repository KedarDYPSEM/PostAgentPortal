function getPlanDurationMonths(paidMonths, explicitDurationMonths) {
  if (explicitDurationMonths !== undefined && explicitDurationMonths !== null && Number(explicitDurationMonths) > 0) {
    return Number(explicitDurationMonths);
  }
  return Number(paidMonths) <= 60 ? 60 : 120;
}

function addMonths(date, months) {
  if (!date || Number.isNaN(date.getTime())) return null;

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const targetFirstDay = new Date(Date.UTC(year, month + months, 1));
  const targetLastDay = new Date(
    Date.UTC(targetFirstDay.getUTCFullYear(), targetFirstDay.getUTCMonth() + 1, 0)
  ).getUTCDate();

  targetFirstDay.setUTCDate(Math.min(day, targetLastDay));
  return targetFirstDay;
}

function calculateMaturityDate(dueDate, paidMonths, durationMonths, startDate) {
  if (startDate) {
    const start = startDate instanceof Date ? startDate : new Date(startDate);
    if (!Number.isNaN(start.getTime())) {
      const duration = getPlanDurationMonths(paidMonths, durationMonths);
      return addMonths(start, duration);
    }
  }

  if (!dueDate) return null;

  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  if (Number.isNaN(due.getTime())) return null;

  const duration = getPlanDurationMonths(paidMonths, durationMonths);
  const remainingMonths = Math.max(Number(duration) - Number(paidMonths || 0), 0);
  return addMonths(due, remainingMonths);
}

function getCustomerProgress(paidMonths, dueDate, explicitDurationMonths, startDate, explicitMaturityDate) {
  const durationMonths = getPlanDurationMonths(paidMonths, explicitDurationMonths);
  let maturityDate = null;

  if (explicitMaturityDate) {
    const parsed = explicitMaturityDate instanceof Date ? explicitMaturityDate : new Date(explicitMaturityDate);
    if (!Number.isNaN(parsed.getTime())) {
      maturityDate = parsed;
    }
  }
  if (!maturityDate) {
    maturityDate = calculateMaturityDate(dueDate, paidMonths, durationMonths, startDate);
  }

  return {
    durationMonths,
    maturityDate,
    status: Number(paidMonths) >= durationMonths ? "Completed" : "Running",
  };
}

function getMaturityAlertInfo(maturityDate, status) {
  if (!maturityDate || status === "Completed") {
    return {
      daysToMaturity: null,
      isMaturingSoon: false,
      isMaturityReached: false,
      maturityAlertLabel: "",
    };
  }

  const mat = maturityDate instanceof Date ? maturityDate : new Date(maturityDate);
  if (Number.isNaN(mat.getTime())) {
    return {
      daysToMaturity: null,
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
    maturityAlertLabel = daysToMaturity === 0 ? "Matures Today" : `Matures in ${daysToMaturity}d`;
  }

  return {
    daysToMaturity,
    isMaturingSoon,
    isMaturityReached,
    maturityAlertLabel,
  };
}

module.exports = {
  addMonths,
  calculateMaturityDate,
  getCustomerProgress,
  getPlanDurationMonths,
  getMaturityAlertInfo,
};
