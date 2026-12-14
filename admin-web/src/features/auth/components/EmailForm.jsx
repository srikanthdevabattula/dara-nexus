import { useState } from "react";
import { Mail, ArrowRight, LockKeyhole } from "lucide-react";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";

const EmailForm = ({
  email,
  onEmailChange,
  onSubmit,
  loading = false,
}) => {
  // Store email validation errors
  const [error, setError] = useState("");

  // Validate email format
  const validateEmail = (value) => {
    const trimmedEmail = value.trim();

    if (!trimmedEmail) {
      return "Email address is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  // Handle email input changes
  const handleChange = (event) => {
    onEmailChange(event.target.value);

    // Clear previous validation errors
    if (error) {
      setError("");
    }
  };

  // Handle form submission
  const handleSubmit = (event) => {
    event.preventDefault();

    // Prevent submission while an API request is processing
    if (loading) return;

    const validationError = validateEmail(email);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");

    // Pass the validated email to the parent component
    onSubmit(email.trim());
  };

  return (
    <div>
      {/* Form heading */}
      <h2 className="text-3xl font-bold tracking-tight
                     text-text-primary sm:text-4xl">
        Welcome back
      </h2>

      <p className="mt-3 text-sm leading-relaxed
                    text-text-secondary">
        Sign in with your authorized university email
        to access the admin portal.
      </p>

      {/* Email login form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 space-y-5"
      >
        <Input
          label="Email address"
          type="email"
          name="email"
          placeholder="admin@university.edu"
          autoComplete="email"
          icon={Mail}
          value={email}
          onChange={handleChange}
          error={error}
          disabled={loading}
          required
        />

        <Button
          type="submit"
          loading={loading}
          fullWidth
        >
          {loading ? (
            "Sending OTP..."
          ) : (
            <>
              Send OTP
              <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      {/* Security information */}
      <div className="mt-6 flex items-start gap-3
                      rounded-lg bg-slate-100 p-4">

        <LockKeyhole
          size={18}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-text-secondary"
        />

        <p className="text-xs leading-relaxed
                      text-text-secondary">
          A one-time verification code will be sent
          to your registered email address.
        </p>
      </div>
    </div>
  );
};

export default EmailForm;