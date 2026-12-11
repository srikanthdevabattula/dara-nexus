import { useRef, useState } from "react";
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
} from "lucide-react";

import Button from "../../../components/ui/Button";

// Number of digits required by our backend
const OTP_LENGTH = 6;

const OtpForm = ({
  email,
  onSubmit,
  onResend,
  onChangeEmail,
  loading = false,
  resending = false,
  resendCountdown = 0,
}) => {
  // Store each OTP digit separately
  const [digits, setDigits] = useState(
    Array(OTP_LENGTH).fill("")
  );

  const [error, setError] = useState("");

  // Store references to all six input fields
  const inputRefs = useRef([]);

  // Disable interactions while an API request is processing
  const busy = loading || resending;

  // Handle individual OTP input changes
  const handleChange = (index, value) => {
    const numericValue = value.replace(/\D/g, "");

    if (value && !numericValue) return;

    const updatedDigits = [...digits];

    updatedDigits[index] = numericValue.slice(-1);

    setDigits(updatedDigits);
    setError("");

    // Automatically focus the next input
    if (numericValue && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (index, event) => {
    if (
      event.key === "Backspace" &&
      !digits[index] &&
      index > 0
    ) {
      event.preventDefault();

      const updatedDigits = [...digits];
      updatedDigits[index - 1] = "";

      setDigits(updatedDigits);
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Allow users to paste the complete OTP
  const handlePaste = (event) => {
    event.preventDefault();

    const pastedOtp = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedOtp) return;

    const updatedDigits = Array(OTP_LENGTH).fill("");

    pastedOtp.split("").forEach((digit, index) => {
      updatedDigits[index] = digit;
    });

    setDigits(updatedDigits);
    setError("");

    // Focus the next empty field or the last field
    const nextIndex = Math.min(
      pastedOtp.length,
      OTP_LENGTH - 1
    );

    inputRefs.current[nextIndex]?.focus();
  };

  // Validate and submit the complete OTP
  const handleSubmit = (event) => {
    event.preventDefault();

    if (busy) return;

    const otp = digits.join("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the complete 6-digit OTP.");

      const emptyIndex = digits.findIndex(
        (digit) => !digit
      );

      inputRefs.current[emptyIndex]?.focus();
      return;
    }

    setError("");

    // Pass the OTP to LoginPage for API verification
    onSubmit(otp);
  };

  // Request a new OTP
  const handleResend = async () => {
    if (busy || resendCountdown > 0) return;

    // Parent returns true when a new OTP is sent successfully
    const success = await onResend();

    if (success) {
      setDigits(Array(OTP_LENGTH).fill(""));
      setError("");
      inputRefs.current[0]?.focus();
    }
  };

  // Convert remaining seconds into MM:SS format
  const formatCountdown = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  return (
    <div>
      {/* Verification icon */}
      <div className="mb-5 inline-flex rounded-xl
                      bg-primary/10 p-3 text-primary">
        <ShieldCheck size={28} aria-hidden="true" />
      </div>

      {/* Form heading */}
      <h2 className="text-3xl font-bold tracking-tight
                     text-text-primary sm:text-4xl">
        Verify your identity
      </h2>

      <p className="mt-3 text-sm leading-relaxed
                    text-text-secondary">
        Enter the 6-digit verification code sent to
      </p>

      <p className="mt-1 break-all text-sm font-semibold
                    text-text-primary">
        {email}
      </p>

      {/* OTP verification form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8"
      >
        <fieldset disabled={busy}>
          <legend className="mb-3 text-sm font-medium
                             text-text-primary">
            Verification code
          </legend>

          {/* Six individual OTP input fields */}
          <div className="grid grid-cols-6 gap-2 sm:gap-3">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={
                  index === 0 ? "one-time-code" : "off"
                }
                maxLength={1}
                value={digit}
                placeholder="0"
                aria-label={`OTP digit ${index + 1}`}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "otp-error" : undefined
                }
                onChange={(event) =>
                  handleChange(index, event.target.value)
                }
                onKeyDown={(event) =>
                  handleKeyDown(index, event)
                }
                onPaste={handlePaste}
                onFocus={(event) => event.target.select()}
                className={`
                  h-13 w-full min-w-0 rounded-lg
                  border bg-white text-center
                  text-xl font-semibold text-text-primary
                  outline-none transition-colors
                  placeholder:text-slate-300
                  disabled:bg-slate-100
                  ${
                    error
                      ? "border-error focus:ring-2 focus:ring-error/20"
                      : "border-border focus:border-primary focus:ring-2 focus:ring-primary/10"
                  }
                `}
              />
            ))}
          </div>
        </fieldset>

        {/* OTP validation error */}
        {error && (
          <p
            id="otp-error"
            role="alert"
            className="mt-2 text-xs text-error"
          >
            {error}
          </p>
        )}

        {/* Verify OTP button */}
        <div className="mt-6">
          <Button
            type="submit"
            loading={loading}
            disabled={resending}
            fullWidth
          >
            {loading ? (
              "Verifying OTP..."
            ) : (
              <>
                Verify & Sign in
                <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Resend OTP and countdown */}
      <div className="mt-5 flex flex-wrap items-center
                      justify-between gap-2 text-xs">

        <span className="text-text-secondary">
          Didn't receive a code?
        </span>

        <button
          type="button"
          onClick={handleResend}
          disabled={busy || resendCountdown > 0}
          className="font-semibold text-primary
                     hover:underline disabled:text-slate-400
                     disabled:no-underline"
        >
          {resending
            ? "Sending..."
            : resendCountdown > 0
              ? `Resend in ${formatCountdown(resendCountdown)}`
              : "Resend OTP"}
        </button>
      </div>

      {/* OTP expiry information */}
      <div className="mt-6 flex items-start gap-3
                      rounded-lg bg-slate-100 p-4">

        <LockKeyhole
          size={18}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-text-secondary"
        />

        <p className="text-xs leading-relaxed
                      text-text-secondary">
          Your verification code is valid for 5 minutes.
          Do not share this code with anyone.
        </p>
      </div>

      {/* Return to email login */}
      <button
        type="button"
        onClick={onChangeEmail}
        disabled={busy}
        className="mt-6 inline-flex items-center gap-2
                   text-sm font-medium text-primary
                   hover:underline disabled:opacity-50"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Change email address
      </button>
    </div>
  );
};

export default OtpForm;