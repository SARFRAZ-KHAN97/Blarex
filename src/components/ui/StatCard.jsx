import { formatCurrency, formatNumber } from "@/lib/utils";

function getDisplayValue(value, format) {
  if (format === "currency") {
    return formatCurrency(value);
  }

  if (format === "number") {
    return formatNumber(value);
  }

  return value;
}

export default function StatCard({
  label,
  value,
  helper,
  trend,
  tone = "neutral",
  format = "number"
}) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <p className="stat-card__label">{label}</p>
      <strong className="stat-card__value">{getDisplayValue(value, format)}</strong>
      <p className="stat-card__helper">{helper}</p>
      {trend ? <p className="stat-card__trend">{trend}</p> : null}
    </article>
  );
}
