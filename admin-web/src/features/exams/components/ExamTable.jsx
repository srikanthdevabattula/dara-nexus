import { Eye, SquarePen, CircleX } from "lucide-react";

// Status badge styles
const STATUS_STYLES = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  RELEASED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  COMPLETED: "bg-slate-100 text-slate-700",
};

// Format backend LocalDateTime values
const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const ExamTable = ({
  exams = [],
  onView,
  onEdit,
  onCancel,
  disabled = false,
}) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-[1100px] text-left text-sm">

        {/* Table headings */}
        <thead className="border-b border-border bg-slate-50">
          <tr className="text-text-secondary">
            <th scope="col" className="px-5 py-4 font-semibold">
              Exam Details
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              Subject
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              Exam Date
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              Download Window
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              Status
            </th>

            <th scope="col" className="px-5 py-4 text-center font-semibold">
              Actions
            </th>
          </tr>
        </thead>

        {/* Table body */}
        <tbody className="divide-y divide-border">
          {exams.map((exam) => {
            // Only scheduled exams can be edited or cancelled
            const isScheduled = exam.status === "SCHEDULED";

            return (
              <tr
                key={exam.id}
                className="transition-colors hover:bg-slate-50"
              >

                {/* Exam name and code */}
                <td className="px-5 py-4">
                  <p className="font-semibold text-text-primary">
                    {exam.examName}
                  </p>

                  <p className="mt-1 text-xs text-text-secondary">
                    {exam.examCode}
                  </p>
                </td>

                {/* Subject name and code */}
                <td className="px-5 py-4">
                  <p className="font-medium text-text-primary">
                    {exam.subjectName}
                  </p>

                  <p className="mt-1 text-xs text-text-secondary">
                    {exam.subjectCode}
                  </p>
                </td>

                {/* Exam date and time */}
                <td className="whitespace-nowrap px-5 py-4 text-text-primary">
                  {formatDateTime(exam.examDate)}
                </td>

                {/* Download start and end time */}
                <td className="whitespace-nowrap px-5 py-4">
                  <div className="space-y-1 text-xs">
                    <p>
                      <span className="font-medium text-text-secondary">
                        Start:{" "}
                      </span>

                      {formatDateTime(exam.downloadStart)}
                    </p>

                    <p>
                      <span className="font-medium text-text-secondary">
                        End:{" "}
                      </span>

                      {formatDateTime(exam.downloadEnd)}
                    </p>
                  </div>
                </td>

                {/* Exam status badge */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                      STATUS_STYLES[exam.status] ??
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {exam.status ?? "UNKNOWN"}
                  </span>
                </td>

                {/* Action buttons */}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-center gap-2">

                    {/* View exam */}
                    <button
                      type="button"
                      title="View exam"
                      aria-label={`View ${exam.examCode}`}
                      disabled={disabled}
                      onClick={() => onView?.(exam.id)}
                      className="rounded-lg p-2 text-primary transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Eye size={18} aria-hidden="true" />
                    </button>

                    {/* Edit scheduled exam */}
                    <button
                      type="button"
                      title={
                        isScheduled
                          ? "Edit exam"
                          : "Only scheduled exams can be edited"
                      }
                      aria-label={`Edit ${exam.examCode}`}
                      disabled={disabled || !isScheduled}
                      onClick={() => onEdit?.(exam.id)}
                      className="rounded-lg p-2 text-primary transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <SquarePen size={18} aria-hidden="true" />
                    </button>

                    {/* Cancel scheduled exam */}
                    <button
                      type="button"
                      title={
                        isScheduled
                          ? "Cancel exam"
                          : "Only scheduled exams can be cancelled"
                      }
                      aria-label={`Cancel ${exam.examCode}`}
                      disabled={disabled || !isScheduled}
                      onClick={() => onCancel?.(exam)}
                      className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CircleX size={18} aria-hidden="true" />
                    </button>

                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>

      </table>
    </div>
  );
};

export default ExamTable;