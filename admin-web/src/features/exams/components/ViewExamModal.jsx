import {
  FileText,
  CalendarClock,
  GraduationCap,
  ShieldCheck,
  History,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Lock,
} from "lucide-react";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";

// Exam status styling
const STATUS_STYLES = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  RELEASED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  COMPLETED: "bg-slate-100 text-slate-700",
};

// Format date and time for display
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

// Calculate download window duration
const getDuration = (start, end) => {
  if (!start || !end) return "—";

  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();

  const difference = endTime - startTime;

  if (!Number.isFinite(difference) || difference <= 0) {
    return "—";
  }

  const totalMinutes = Math.floor(difference / 60000);

  if (totalMinutes === 0) {
    return "Less than 1 minute";
  }

  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  return [
    days > 0
      ? `${days} ${days === 1 ? "day" : "days"}`
      : null,

    hours > 0
      ? `${hours} ${hours === 1 ? "hour" : "hours"}`
      : null,

    minutes > 0
      ? `${minutes} ${minutes === 1 ? "minute" : "minutes"}`
      : null,
  ]
    .filter(Boolean)
    .join(" ");
};

// Reusable read-only detail field
const DetailField = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs font-medium text-text-secondary">
      {label}
    </p>

    <p className="mt-1 break-words text-sm font-medium text-text-primary">
      {value ?? "—"}
    </p>
  </div>
);

// Reusable section heading
const SectionHeading = ({ icon: Icon, title }) => (
  <div className="flex items-center gap-2">
    <Icon
      size={20}
      className="text-primary"
      aria-hidden="true"
    />

    <h3 className="font-semibold text-text-primary">
      {title}
    </h3>
  </div>
);

const ViewExamModal = ({
  open = false,
  onClose,

  // Exam details
  exam = null,
  loading = false,
  error = null,
  onRetry,

  // Existing college data
  colleges = [],
  collegesLoading = false,
  collegesError = null,
}) => {
  // Map college IDs to college information
  const collegeMap = new Map(
    colleges.map((college) => [
      String(college.id),
      college,
    ])
  );

  // College assignments returned by exam details API
  const assignedColleges = Array.isArray(
    exam?.assignedColleges
  )
    ? exam.assignedColleges
    : [];

  const hasAssignmentData = Array.isArray(
    exam?.assignedColleges
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Exam Details"
      description="View examination information and college assignments."
      size="xl"
    >
      {/* Loading state */}
      {loading ? (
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

      /* API error state */
      ) : error ? (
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
            {error}
          </p>

          {onRetry && (
            <Button
              variant="outline"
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

      /* Exam details */
      ) : exam ? (
        <div className="space-y-6">

          {/* Exam summary */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-slate-50 p-4">

            <div className="rounded-xl bg-blue-100 p-3">
              <FileText
                size={28}
                className="text-primary"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="break-words text-lg font-semibold text-text-primary">
                {exam.examName}
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                {exam.examCode}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                STATUS_STYLES[exam.status] ||
                "bg-slate-100 text-slate-700"
              }`}
            >
              {exam.status || "UNKNOWN"}
            </span>
          </div>

          {/* Section 1: Exam information */}
          <section className="space-y-4">
            <SectionHeading
              icon={FileText}
              title="Exam Information"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailField
                label="Exam Name"
                value={exam.examName}
              />

              <DetailField
                label="Exam Code"
                value={exam.examCode}
              />

              <DetailField
                label="Subject Name"
                value={exam.subjectName}
              />

              <DetailField
                label="Subject Code"
                value={exam.subjectCode}
              />
            </div>
          </section>

          {/* Section 2: Exam schedule */}
          <section className="space-y-4 border-t border-border pt-6">
            <SectionHeading
              icon={CalendarClock}
              title="Exam Schedule"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailField
                label="Exam Date & Time"
                value={formatDateTime(exam.examDate)}
              />

              <DetailField
                label="Download Duration"
                value={getDuration(
                  exam.downloadStart,
                  exam.downloadEnd
                )}
              />

              <DetailField
                label="Download Start"
                value={formatDateTime(
                  exam.downloadStart
                )}
              />

              <DetailField
                label="Download End"
                value={formatDateTime(
                  exam.downloadEnd
                )}
              />
            </div>
          </section>

          {/* Section 3: Question paper information */}
          <section className="space-y-4 border-t border-border pt-6">
            <SectionHeading
              icon={ShieldCheck}
              title="Question Paper"
            />

            <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
              <ShieldCheck
                size={28}
                className="shrink-0 text-green-600"
                aria-hidden="true"
              />

              <div className="flex-1">
                <p className="text-sm font-semibold text-green-800">
                  Protected Question Paper
                </p>

                <p className="mt-1 text-xs text-green-700">
                  Question paper storage uses
                  server-side AES-256-GCM encryption.
                </p>
              </div>

              <Lock
                size={18}
                className="text-green-600"
                aria-hidden="true"
              />
            </div>
          </section>

          {/* Section 4: Assigned colleges */}
          <section className="space-y-4 border-t border-border pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionHeading
                icon={GraduationCap}
                title="Assigned Colleges"
              />

              {hasAssignmentData && (
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-primary">
                  {assignedColleges.length} colleges
                </span>
              )}
            </div>

            {/* College lookup information */}
            {collegesLoading && (
              <p
                role="status"
                className="text-xs text-text-secondary"
              >
                Loading college names...
              </p>
            )}

            {collegesError && (
              <p className="text-xs text-amber-700">
                College names are unavailable.
                Assignment IDs are shown instead.
              </p>
            )}

            {!hasAssignmentData ? (
              <div className="rounded-lg border border-border p-5 text-center text-sm text-text-secondary">
                College assignment information
                is unavailable.
              </div>
            ) : assignedColleges.length === 0 ? (
              <div className="rounded-lg border border-border p-5 text-center text-sm text-text-secondary">
                No colleges assigned to this exam.
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-border">
                <div className="max-h-80 overflow-auto">

                  <table className="w-full min-w-[650px] text-left text-sm">

                    <thead className="sticky top-0 bg-slate-50 text-xs text-text-secondary">
                      <tr>
                        <th className="px-4 py-3 font-semibold">
                          College
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Access
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Email Sent
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Downloaded
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                      {assignedColleges.map(
                        (assignment) => {
                          const college = collegeMap.get(
                            String(assignment.collegeId)
                          );

                          return (
                            <tr
                              key={
                                assignment.id ??
                                assignment.collegeId
                              }
                              className="hover:bg-slate-50"
                            >
                              {/* College information */}
                              <td className="px-4 py-3">
                                <p className="font-medium text-text-primary">
                                  {college?.collegeName ??
                                    `College #${assignment.collegeId}`}
                                </p>

                                {college?.collegeCode && (
                                  <p className="mt-1 text-xs text-text-secondary">
                                    {college.collegeCode}
                                  </p>
                                )}
                              </td>

                              {/* Access status */}
                              <td className="px-4 py-3">
                                <span
                                  className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                                    assignment.accessEnabled
                                      ? "bg-green-100 text-green-700"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {assignment.accessEnabled
                                    ? "Enabled"
                                    : "Disabled"}
                                </span>
                              </td>

                              {/* Email sent time */}
                              <td className="px-4 py-3 text-xs text-text-secondary">
                                {assignment.emailSentAt
                                  ? formatDateTime(
                                      assignment.emailSentAt
                                    )
                                  : "Not sent"}
                              </td>

                              {/* Download time */}
                              <td className="px-4 py-3 text-xs">
                                {assignment.downloadedAt ? (
                                  <span className="text-green-700">
                                    {formatDateTime(
                                      assignment.downloadedAt
                                    )}
                                  </span>
                                ) : (
                                  <span className="text-text-secondary">
                                    Pending
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Section 5: Record information */}
          <section className="space-y-4 border-t border-border pt-6">
            <SectionHeading
              icon={History}
              title="Record Information"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailField
                label="Created At"
                value={formatDateTime(exam.createdAt)}
              />

              <DetailField
                label="Last Updated"
                value={formatDateTime(exam.updatedAt)}
              />
            </div>
          </section>
        </div>

      /* No exam data */
      ) : (
        <div className="p-8 text-center text-sm text-text-secondary">
          No exam details available.
        </div>
      )}

      {/* Modal footer */}
      <div className="mt-6 flex justify-end border-t border-border pt-5">
        <Button
          type="button"
          variant="primary"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </Modal>
  );
};

export default ViewExamModal;