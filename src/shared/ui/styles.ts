export const BUTTON_BASE_CLASSES =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

export const BUTTON_VARIANT_CLASSES = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-foreground hover:bg-surface-raised",
  danger: "bg-danger text-slate-950 hover:bg-danger-hover",
  ghost: "text-foreground hover:bg-surface-raised",
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANT_CLASSES;

export const INPUT_CLASSES =
  "block w-full min-h-11 rounded-xl border border-border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted focus:border-primary aria-[invalid=true]:border-danger";

export const LABEL_CLASSES = "block text-sm font-medium text-foreground";
export const HINT_CLASSES = "text-sm text-muted";
export const ERROR_TEXT_CLASSES = "text-sm font-medium text-danger";
export const CARD_CLASSES = "rounded-2xl border border-border bg-surface p-4 sm:p-6";
export const BADGE_CLASSES =
  "inline-flex items-center rounded-full border border-border bg-surface-raised px-2.5 py-0.5 text-xs font-medium text-foreground";
export const SUCCESS_BADGE_CLASSES = "border-primary/40 bg-primary-soft text-primary";
export const CHECKBOX_CLASSES = "size-5 rounded border-border accent-primary";
