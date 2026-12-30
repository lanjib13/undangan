import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-sage text-white hover:bg-sage-dark focus-visible:ring-sage/50 shadow-sm",
  secondary:
    "bg-forest text-white hover:bg-ink focus-visible:ring-forest/50 shadow-sm",
  outline:
    "border border-sage/50 bg-transparent text-forest hover:bg-sage/10 focus-visible:ring-sage/40",
  ghost:
    "bg-transparent text-forest hover:bg-sage/10 focus-visible:ring-sage/40",
  danger:
    "bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-500/40",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs rounded-full",
  md: "px-4 py-2 text-sm rounded-full",
  lg: "px-6 py-2.5 text-sm rounded-full",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
