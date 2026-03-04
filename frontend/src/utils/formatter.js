export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return "₹ 0.00";

  // Format with Indian numbering system
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return formatter.format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return "-";
  try {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "-";
  }
};

export const getStatusColor = (status) => {
  switch (status?.toUpperCase()) {
    case "PAID":
      return "success";
    case "PENDING":
      return "warning";
    case "OVERDUE":
      return "error";
    case "DRAFT":
      return "default";
    case "ARCHIVED":
      return "default";
    default:
      return "default";
  }
};

// Simple formatter for PDF (without extra characters)
export const formatPdfCurrency = (amount) => {
  if (amount === undefined || amount === null) return "₹ 0.00";

  // Simple formatting without Intl to avoid special characters
  const rounded = Math.round(amount * 100) / 100;
  const parts = rounded.toFixed(2).split(".");
  const wholePart = parts[0];
  const decimalPart = parts[1];

  // Add commas for thousands (Indian format)
  const lastThree = wholePart.slice(-3);
  const otherNumbers = wholePart.slice(0, -3);
  const formatted = otherNumbers
    ? otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree
    : lastThree;

  return `₹ ${formatted}.${decimalPart}`;
};
