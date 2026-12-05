const { calculateMaturityDate, getPlanDurationMonths, getMaturityAlertInfo } = require("./maturity");

function toCustomerView(customer) {
  if (!customer) return null;

  const data = typeof customer.toObject === "function" ? customer.toObject() : { ...customer };
  const dueDate = data.dueDate || data.maturityDate || null;
  const durationMonths = getPlanDurationMonths(data.paidMonths, data.durationMonths);
  const maturityDate =
    data.maturityDate ||
    calculateMaturityDate(dueDate, data.paidMonths, durationMonths, data.startDate);
  const status =
    data.status === "Completed" || Number(data.paidMonths) >= durationMonths
      ? "Completed"
      : "Running";
  const maturityAlert = getMaturityAlertInfo(maturityDate, status);

  delete data.password;

  return {
    ...data,
    mobileNumber: data.mobileNumber || "",
    startDate: data.startDate || null,
    notes: data.notes || "",
    dueDate,
    durationMonths,
    maturityDate,
    status,
    ...maturityAlert,
  };
}

module.exports = {
  toCustomerView,
};
