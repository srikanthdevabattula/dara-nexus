import { useId } from "react";

const Input = ({
  label,
  type = "text",
  error,
  icon: Icon,
  required = false,
  disabled = false,
  className = "",
  id,
  ...props
}) => {
  // Generate a unique ID for accessibility
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      {/* Input label */}
      {label && (
        <label
          htmlFor={inputId}
          className="mb-2 block text-sm font-medium text-text-primary"
        >
          {label}

          {required && (
            <span className="ml-1 text-error">*</span>
          )}
        </label>
      )}

      <div className="relative">
        {/* Optional input icon */}
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2
                       -translate-y-1/2 text-text-secondary"
          />
        )}

        {/* Input field */}
        <input
          {...props}
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : props["aria-describedby"]
          }
          className={`
            w-full rounded-lg border bg-white
            px-4 py-3 text-sm text-text-primary
            placeholder:text-slate-400
            outline-none transition-colors duration-200
            disabled:cursor-not-allowed disabled:bg-slate-100
            ${Icon ? "pl-10" : ""}
            ${
              error
                ? "border-error focus:ring-2 focus:ring-error/20"
                : "border-border focus:border-primary focus:ring-2 focus:ring-primary/10"
            }
            ${className}
          `}
        />
      </div>

      {/* Display validation error below the input */}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;