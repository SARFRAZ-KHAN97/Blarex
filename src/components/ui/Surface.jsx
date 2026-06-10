import { cn } from "@/lib/utils";

export default function Surface({
  title,
  subtitle,
  action,
  footer,
  className,
  children
}) {
  return (
    <section className={cn("surface", className)}>
      {title || subtitle || action ? (
        <div className="surface__header">
          <div className="stack-xs">
            {title ? <h2 className="surface__title">{title}</h2> : null}
            {subtitle ? <p className="surface__subtitle">{subtitle}</p> : null}
          </div>
          {action ? <div className="surface__action">{action}</div> : null}
        </div>
      ) : null}
      {children}
      {footer ? <div className="surface__footer">{footer}</div> : null}
    </section>
  );
}
