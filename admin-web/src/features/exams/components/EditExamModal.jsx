import {
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Info,
  Lock,
} from "lucide-react";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import ExamForm from "./ExamForm";

// Convert exam details into form values
const getInitialValues = (exam) => ({
  examName: exam.examName ?? "",
  examCode: exam.examCode ?? "",
  subjectName: exam.subjectName ?? "",
  subjectCode: exam.subjectCode ?? "",

  // Preserve backend LocalDateTime values
  examDate: exam.examDate ?? "",
  downloadStart: exam.downloadStart ?? "",
  downloadEnd: exam.downloadEnd ?? "",

  // Convert college assignments into college IDs
  collegeIds: exam.assignedColleges.map(
    (assignment) => Number(assignment.collegeId)
  ),
});

const EditExamModal = ({
  open = false,
  onClose,
  onSubmit,

  // Exam details
  exam = null,
  detailsLoading = false,
  detailsError = null,
  onRetry,

  // College data
  colleges = [],
  collegesLoading = false,
  collegesError = null,
  onRetryColleges,

  // Update operation state
  loading = false,
  error = null,
}) => {
  // Verify that complete assignment data is available
  const hasAssignmentData = Array.isArray(
    exam?.assignedColleges
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Exam"
      description="Update examination details, schedule and college assignments."
      size="xl"
      loading={loading}
      closeOnBackdrop={false}
    >
      {open && (
        <>

          {/* Loading exam details */}
          {detailsLoading ? (
            <div
              role="status"
              className="flex min-h-60 flex-col items-center justify-center gap-3"
            >
              <LoaderCircle
                size={32}
                className="animate-spin text-primary"
                aria-hidden="true"
              />

              <p className="text-sm text-text-secondary">
                Loading exam details...
              </p>
            </div>

          /* Exam details API error */
          ) : detailsError ? (
            <div
              role="alert"
              className="flex min-h-60 flex-col items-center justify-center gap-4 text-center"
            >
              <AlertCircle
                size={36}
                className="text-red-600"
                aria-hidden="true"
              />

              <p className="text-sm text-red-600">
                {detailsError}
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                >
                  Close
                </Button>

                {onRetry && (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={onRetry}
                  >
                    <RefreshCw
                      size={16}
                      aria-hidden="true"
                    />
                    Try Again
                  </Button>
                )}
              </div>
            </div>

          /* Missing exam details */
          ) : !exam ? (
            <div className="flex min-h-60 flex-col items-center justify-center gap-4 text-center">
              <AlertCircle
                size={32}
                className="text-text-secondary"
                aria-hidden="true"
              />

              <p className="text-sm text-text-secondary">
                No exam details available.
              </p>

              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Close
              </Button>
            </div>

          /* Prevent editing non-scheduled exams */
          ) : exam.status !== "SCHEDULED" ? (
            <div className="flex min-h-60 flex-col items-center justify-center gap-4 text-center">
              <div className="rounded-full bg-amber-100 p-4">
                <Lock
                  size={32}
                  className="text-amber-600"
                  aria-hidden="true"
                />
              </div>

              <h3 className="font-semibold text-text-primary">
                Exam Cannot Be Edited
              </h3>

              <p className="text-sm text-text-secondary">
                Only scheduled examinations can be
                modified.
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

          /* Prevent editing incomplete assignment data */
          ) : !hasAssignmentData ? (
            <div
              role="alert"
              className="flex min-h-60 flex-col items-center justify-center gap-4 text-center"
            >
              <AlertCircle
                size={32}
                className="text-amber-600"
                aria-hidden="true"
              />

              <p className="text-sm text-text-secondary">
                College assignment information is
                unavailable. Reload the exam details
                before editing.
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                >
                  Close
                </Button>

                {onRetry && (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={onRetry}
                  >
                    <RefreshCw
                      size={16}
                      aria-hidden="true"
                    />
                    Try Again
                  </Button>
                )}
              </div>
            </div>

          /* Edit exam form */
          ) : (
            <div className="space-y-6">

              {/* Editing information */}
              <div className="flex flex-wrap items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <Info
                  size={20}
                  className="shrink-0 text-blue-600"
                  aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-blue-800">
                    Editing {exam.examCode}
                  </p>

                  <p className="mt-1 text-xs text-blue-700">
                    Only scheduled examinations can
                    be modified.
                  </p>
                </div>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  SCHEDULED
                </span>
              </div>

              {/* Reusable exam form */}
              <ExamForm
                key={exam.id}
                mode="edit"
                initialValues={getInitialValues(exam)}

                // College data
                colleges={colleges}
                collegesLoading={collegesLoading}
                collegesError={collegesError}
                onRetryColleges={onRetryColleges}

                // Form operations
                onSubmit={onSubmit}
                onCancel={onClose}
                loading={loading}
                serverError={error}
              />
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default EditExamModal;