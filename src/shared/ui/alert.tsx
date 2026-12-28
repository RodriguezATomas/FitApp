import type { ReactNode } from "react";
import { classNames } from "@/shared/lib/class-names";

const ALERT_VARIANT_CLASSES = {
  info: "border-sky-800 bg-sky-950/60 text-sky-100",
  success: "border-primary/40 bg-primary-soft text-lime-100",
  warning: "border-amber-800 bg-amber-950/60 text-amber-100",
  error: "border-red-800 bg-red-950/60 text-red-100",
} as const;

interface AlertProps {
  variant?: keyof typeof ALERT_VARIANT_CLASSES;
  title?: string;
  children?: ReactNode;
  className?: string;
}

export function Alert({ variant = "info", title, children, className }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={classNames(
        "rounded-xl border p-3 text-sm",
        ALERT_VARIANT_CLASSES[variant],
        className,
      )}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-1" : undefined}>{children}</div>}
    </div>
  );
}
