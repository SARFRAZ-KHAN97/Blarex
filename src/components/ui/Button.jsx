import Link from "next/link";

import { cn } from "@/lib/utils";

const variantClasses = {
  primary: "button--primary",
  secondary: "button--secondary",
  ghost: "button--ghost",
  subtle: "button--subtle",
  danger: "button--danger"
};

const sizeClasses = {
  sm: "button--sm",
  md: "button--md"
};

export default function Button({
  href,
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  ...props
}) {
  const classes = cn(
    "button",
    variantClasses[variant] || variantClasses.primary,
    sizeClasses[size] || sizeClasses.md,
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {icon}
        <span>{children}</span>
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {icon}
      <span>{children}</span>
    </button>
  );
}
