export function cn(...values) {
  return values.filter(Boolean).join(" ");
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatCompactCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function formatDateRange(start, end) {
  return `${formatDate(start)} - ${formatDate(end)}`;
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function getInitials(value = "") {
  return value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function getStatusTone(status = "") {
  const normalized = status.toLowerCase();

  if (["approved", "active", "on track", "present"].includes(normalized)) {
    return "success";
  }

  if (["pending", "warning", "review"].includes(normalized)) {
    return "warning";
  }

  if (["rejected", "critical", "overdue", "absent"].includes(normalized)) {
    return "critical";
  }

  return "neutral";
}

export function buildQueryString(query = {}) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}
