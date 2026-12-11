import { LoaderCircle } from "lucide-react";

// Centralized button variants
const variants = {
  primary: "bg-primary text-white hover:bg-primary-dark",
  secondary: "bg-slate-100 text-text-primary hover:bg-slate-200",
  outline: "border border-border bg-white text-primary hover:bg-slate-50",
  danger: "bg-error text-white hover:bg-red-700",
};

const Button = ({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  fullWidth = false,
  className = "",
  ...props
}) => {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-lg px-5 py-3 text-sm font-semibold
        transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-primary
        disabled:opacity-60
        disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {/* Display spinner while an API request is processing */}
      {loading && (
        <LoaderCircle
          size={18}
          className="animate-spin"
          aria-hidden="true"
        />
      )}

      {/* Button text or custom content */}
      {children}
    </button>
  );
};

export default Button;