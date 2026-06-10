import { cn } from "@/lib/utils";

export default function Field({ label, hint, required, className, children }) {
  return (
    <label className={cn("field", className)}>
      <span className="field__label">
        {label}
        {required ? <span className="field__required">*</span> : null}
      </span>
      {children}
      {hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
}
