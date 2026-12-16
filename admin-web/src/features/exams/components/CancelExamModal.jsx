import {
  AlertTriangle,
  FileText,
  CircleX,
  AlertCircle,
  Lock,
} from "lucide-react";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";

// Cancellation consequences
const CANCELLATION_EFFECTS = [
  "Exam status changes to CANCELLED.",
  "Assigned college access will be disabled.",
  "Existing college password hashes will be cleared.",
  "The exam record will remain in the system.",
];

// Format exam date and time
const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const CancelExamModal = ({
  open = false,
  onClose,
  onConfirm,

  // Selected exam
  exam = null,

  // Cancellation operation state
  loading = false,
  error = null,
}) => {
  // Only scheduled exams can be cancelled
  const canCancel =
    exam?.id != null &&
    exam.status === "SCHEDULED";

  // Handle cancellation confirmation
  const handleConfirm = () => {
    if (!canCancel || loading) return;

    onConfirm?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancel Exam"
      description="Review the examination before confirming cancellation."
      size="md"
      loading={loading}
      closeOnBackdrop={false}
    >
      {!exam ? (
        /* Missing exam information */
        <div className="flex min-h-40 flex-col items-center justify-center gap-4 text-center">
          <AlertCircle
            size={32}
            className="text-text-secondary"
            aria-hidden="true"
          />

          <p className="text-sm text-text-secondary">
            No examination selected.
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            Close
          </Button>
        </div>

      ) : !canCancel ? (
        /* Prevent cancellation of non-scheduled exams */
        <div className="flex min-h-40 flex-col items-center justify-center gap-4 text-center">
          <div className="rounded-full bg-amber-100 p-4">
            <Lock
              size={32}
              className="text-amber-600"
              aria-hidden="true"
            />
          </div>

          <h3 className="font-semibold text-text-primary">
            Exam Cannot Be Cancelled
          </h3>

          <p className="text-sm text-text-secondary">
            Only scheduled examinations can be
            cancelled.
          </p>

          <p className="text-sm font-medium">
            Current status: {exam.status}
          </p>

          <Button
            type="button"
            variant="primary"
            onClick={onClose}
          >
            Close
          </Button>
        </div>

      ) : (
        <div className="space-y-5">

          {/* API error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
            >
              <AlertCircle
                size={18}
                className="shrink-0 text-red-600"
                aria-hidden="true"
              />

              <p className="text-sm text-red-700">
                {error}
              </p>
            </div>
          )}

          {/* Cancellation confirmation */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="rounded-full bg-red-100 p-4">
              <AlertTriangle
                size={32}
                className="text-red-600"
                aria-hidden="true"
              />
            </div>

            <h3 className="text-lg font-semibold text-text-primary">
              Are you sure you want to cancel this exam?
            </h3>

            <p className="text-sm text-text-secondary">
              This action cannot be undone.
            </p>
          </div>

          {/* Selected exam information */}
          <div className="space-y-4 rounded-xl border border-border bg-slate-50 p-4">

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3">
                <FileText
                  size={24}
                  className="text-primary"
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="break-words text-sm font-semibold text-text-primary">
                  {exam.examName}
                </h4>

                <p className="mt-1 text-xs text-text-secondary">
                  {exam.examCode}
                </p>
              </div>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                SCHEDULED
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">

              <div>
                <p className="text-xs text-text-secondary">
                  Subject
                </p>

                <p className="mt-1 break-words text-sm font-medium text-text-primary">
                  {exam.subjectName ?? "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-text-secondary">
                  Subject Code
                </p>

                <p className="mt-1 break-words text-sm font-medium text-text-primary">
                  {exam.subjectCode ?? "—"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs text-text-secondary">
                  Exam Date & Time
                </p>

                <p className="mt-1 text-sm font-medium text-text-primary">
                  {formatDateTime(exam.examDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Cancellation consequences */}
          <div className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <h4 className="text-sm font-semibold text-red-800">
              What happens after cancellation?
            </h4>

            <ul className="space-y-2">
              {CANCELLATION_EFFECTS.map((effect) => (
                <li
                  key={effect}
                  className="flex items-start gap-2"
                >
                  <AlertCircle
                    size={14}
                    className="mt-0.5 shrink-0 text-red-600"
                    aria-hidden="true"
                  />

                  <span className="text-xs leading-relaxed text-red-800">
                    {effect}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Confirmation buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">

            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Keep Exam
            </Button>

            <Button
              type="button"
              variant="danger"
              onClick={handleConfirm}
              loading={loading}
              disabled={loading || !canCancel}
            >
              <CircleX
                size={18}
                aria-hidden="true"
              />

              Cancel Exam
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default CancelExamModal;