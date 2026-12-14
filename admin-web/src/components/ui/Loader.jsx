import { LoaderCircle } from "lucide-react";

// Available loader sizes
const sizes = {
  sm: 18,
  md: 32,
  lg: 48,
};

const Loader = ({
  size = "md",
  message = "Loading...",
  fullScreen = false,
  className = "",
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex flex-col items-center justify-center gap-3
        ${
          fullScreen
            ? "fixed inset-0 z-50 bg-background"
            : "w-full py-8"
        }
        ${className}
      `}
    >
      {/* Animated loading spinner */}
      <LoaderCircle
        size={sizes[size] || sizes.md}
        className="animate-spin text-primary"
        aria-hidden="true"
      />

      {/* Optional loading message */}
      {message && (
        <p className="text-sm font-medium text-text-secondary">
          {message}
        </p>
      )}

      {/* Accessibility fallback when no message is provided */}
      {!message && <span className="sr-only">Loading</span>}
    </div>
  );
};

export default Loader;