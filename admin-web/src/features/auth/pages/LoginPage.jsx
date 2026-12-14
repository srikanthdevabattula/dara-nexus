import { useEffect, useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import toast from "react-hot-toast";

import AuthLayout from "../../../layouts/AuthLayout";
import Loader from "../../../components/ui/Loader";
import Button from "../../../components/ui/Button";

import EmailForm from "../components/EmailForm";
import OtpForm from "../components/OtpForm";

import useAuth from "../hooks/useAuth";
import { sendOtp } from "../api/auth.api";
import { getErrorMessage } from "../../../utils/errorHandler";

// OTP resend cooldown in seconds
const RESEND_COOLDOWN = 60;

const LoginPage = () => {
  // Authentication state and actions from Redux
  const {
    isAuthenticated,
    initializing,
    loading,
    sessionError,
    verifySession,
    login,
    resetError,
  } = useAuth();

  // Login stages: email or otp
  const [step, setStep] = useState("email");

  // Email input state
  const [email, setEmail] = useState("");

  // Send and resend OTP loading states
  const [sending, setSending] = useState(false);
  const [resending, setResending] = useState(false);

  // Prevent duplicate authentication requests
  const requestInProgress = useRef(false);

  // OTP resend countdown
  const [resendCountdown, setResendCountdown] = useState(0);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);

  // Start the resend cooldown
  const startCountdown = () => {
    setResendAvailableAt(
      Date.now() + RESEND_COOLDOWN * 1000
    );

    setResendCountdown(RESEND_COOLDOWN);
  };

  // Update countdown using the actual remaining time
  useEffect(() => {
    if (!resendAvailableAt) return;

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil(
          (resendAvailableAt - Date.now()) / 1000
        )
      );

      setResendCountdown(remaining);

      if (remaining === 0) {
        setResendAvailableAt(0);
      }
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [resendAvailableAt]);

  // ==========================================
  // SEND OTP
  // ==========================================

  const handleSendOtp = async (submittedEmail) => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;
    setSending(true);
    resetError();

    try {
      const response = await sendOtp(submittedEmail);

      // Store the validated email
      setEmail(submittedEmail);

      // Move to OTP verification screen
      setStep("otp");

      startCountdown();

      toast.success(
        response.message || "OTP sent successfully"
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSending(false);
      requestInProgress.current = false;
    }
  };

  // ==========================================
  // VERIFY OTP
  // ==========================================

  const handleVerifyOtp = async (otp) => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    try {
      const response = await login(email, otp);

      toast.success(
        response.message || "Login successful"
      );

      // Navigation is handled by isAuthenticated
    } catch (error) {
      // Redux rejected thunks return error message strings
      toast.error(
        typeof error === "string"
          ? error
          : getErrorMessage(error, "OTP verification failed.")
      );
    } finally {
      requestInProgress.current = false;
    }
  };

  // ==========================================
  // RESEND OTP
  // ==========================================

  const handleResendOtp = async () => {
    if (
      requestInProgress.current ||
      resendCountdown > 0
    ) {
      return false;
    }

    requestInProgress.current = true;
    setResending(true);
    resetError();

    try {
      const response = await sendOtp(email);

      startCountdown();

      toast.success(
        response.message || "New OTP sent successfully"
      );

      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));

      return false;
    } finally {
      setResending(false);
      requestInProgress.current = false;
    }
  };

  // ==========================================
  // CHANGE EMAIL
  // ==========================================

  const handleChangeEmail = () => {
    if (requestInProgress.current) return;

    resetError();

    // Return to the email input screen
    setStep("email");
  };

  // ==========================================
  // SESSION VERIFICATION
  // ==========================================

  // Display loader while checking existing session
  if (initializing) {
    return (
      <Loader
        fullScreen
        size="lg"
        message="Verifying your session..."
      />
    );
  }

  // Redirect authenticated admin to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Handle session verification failures
  if (sessionError) {
    return (
      <AuthLayout>
        <h2 className="text-2xl font-bold text-text-primary">
          Unable to verify session
        </h2>

        <p className="mt-3 text-sm text-text-secondary">
          {sessionError}
        </p>

        <Button
          fullWidth
          className="mt-6"
          onClick={async () => {
            try {
              await verifySession();
            } catch (error) {
              toast.error(
                typeof error === "string"
                  ? error
                  : getErrorMessage(error)
              );
            }
          }}
        >
          Try again
        </Button>
      </AuthLayout>
    );
  }

  // ==========================================
  // LOGIN PAGE UI
  // ==========================================

  return (
    <AuthLayout>
      {step === "email" ? (
        <EmailForm
          email={email}
          onEmailChange={setEmail}
          onSubmit={handleSendOtp}
          loading={sending}
        />
      ) : (
        <OtpForm
          email={email}
          onSubmit={handleVerifyOtp}
          onResend={handleResendOtp}
          onChangeEmail={handleChangeEmail}
          loading={loading}
          resending={resending}
          resendCountdown={resendCountdown}
        />
      )}
    </AuthLayout>
  );
};

export default LoginPage;