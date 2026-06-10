import { cn } from "@/lib/utils";

const toneClasses = {
  neutral: "badge--neutral",
  success: "badge--success",
  warning: "badge--warning",
  critical: "badge--critical"
};

export default function Badge({ children, variant = "neutral", className }) {
  return (
    <span className={cn("badge", toneClasses[variant] || toneClasses.neutral, className)}>
      {children}
    </span>
  );
}
