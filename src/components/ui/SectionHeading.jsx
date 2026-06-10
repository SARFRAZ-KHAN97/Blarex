import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow = "Operational view",
  title,
  description,
  action,
  className
}) {
  return (
    <div className={cn("section-heading", className)}>
      <div className="stack-xs">
        <p className="section-kicker">{eyebrow}</p>
        <h2 className="section-title">{title}</h2>
        {description ? <p className="section-copy">{description}</p> : null}
      </div>
      {action ? <div className="section-action">{action}</div> : null}
    </div>
  );
}
