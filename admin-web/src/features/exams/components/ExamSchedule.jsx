import {
  CalendarClock,
  Clock,
  Info,
  AlertTriangle,
} from "lucide-react";

// Schedule field configuration
const SCHEDULE_FIELDS = [
  {
    name: "examDate",
    label: "Exam Date & Time",
    description: "Scheduled examination start time.",
  },
  {
    name: "downloadStart",
    label: "Download Start",
    description: "When colleges can begin downloading.",
  },
  {
    name: "downloadEnd",
    label: "Download End",
    description: "When question paper access expires.",
  },
];

// Shared input styling
const inputClass =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50";

// Format backend LocalDateTime for datetime-local input
const formatInputDate = (value) => {
  if (!value) return "";

  return value.slice(0, 16);
};

// Calculate download duration
const getDownloadDuration = (start, end) => {
  if (!start || !end) return null;

  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();

  if (
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    endTime <= startTime
  ) {
    return null;
  }

  const totalMinutes = Math.floor(
    (endTime - startTime) / 60000
  );

  if (totalMinutes === 0) {
    return "Less than 1 minute";
  }

  const days = Math.floor(totalMinutes / 1440);

  const hours = Math.floor(
    (totalMinutes % 1440) / 60
  );

  const minutes = totalMinutes % 60;

  const parts = [];

  if (days > 0) {
    parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  }

  if (hours > 0) {
    parts.push(
      `${hours} ${hours === 1 ? "hour" : "hours"}`
    );
  }

  if (minutes > 0) {
    parts.push(
      `${minutes} ${minutes === 1 ? "minute" : "minutes"}`
    );
  }

  return parts.join(" ");
};

const ExamSchedule = ({
  values = {},
  errors = {},
  onChange,
  disabled = false,
}) => {
  // Calculate the configured download duration
  const duration = getDownloadDuration(
    values.downloadStart,
    values.downloadEnd
  );

  const examTime = new Date(
    values.examDate
  ).getTime();

  const downloadEndTime = new Date(
    values.downloadEnd
  ).getTime();

  // Warn when the download window extends beyond
  // the scheduled examination start time
  const showScheduleWarning =
    duration !== null &&
    Number.isFinite(examTime) &&
    Number.isFinite(downloadEndTime) &&
    downloadEndTime > examTime;

  return (
    <section className="space-y-4">

      {/* Section heading */}
      <div className="flex items-center gap-2">
        <CalendarClock
          size={20}
          className="text-primary"
          aria-hidden="true"
        />

        <h3 className="font-semibold text-text-primary">
          Exam Schedule
        </h3>
      </div>

      <p className="text-sm text-text-secondary">
        Configure the examination date and authorized
        question paper download period.
      </p>

      {/* Schedule fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SCHEDULE_FIELDS.map((field) => (
          <div
            key={field.name}
            className={
              field.name === "examDate"
                ? "sm:col-span-2"
                : ""
            }
          >
            <label
              htmlFor={`exam-${field.name}`}
              className="mb-2 block text-sm font-medium text-text-secondary"
            >
              {field.label}

              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <input
              id={`exam-${field.name}`}
              name={field.name}
              type="datetime-local"
              value={formatInputDate(
                values[field.name]
              )}
              onChange={(event) =>
                onChange(
                  field.name,
                  event.target.value
                )
              }
              disabled={disabled}
              required
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={`description-${field.name}${
                errors[field.name]
                  ? ` error-${field.name}`
                  : ""
              }`}
              className={`${inputClass} ${
                errors[field.name]
                  ? "border-red-500"
                  : "border-border"
              }`}
            />

            <p
              id={`description-${field.name}`}
              className="mt-1 text-xs text-text-secondary"
            >
              {field.description}
            </p>

            {/* Field validation error */}
            {errors[field.name] && (
              <p
                id={`error-${field.name}`}
                className="mt-1 text-xs text-red-600"
              >
                {errors[field.name]}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Download duration summary */}
      {duration && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <Clock
              size={20}
              className="text-primary"
              aria-hidden="true"
            />

            <span className="text-sm font-medium text-text-primary">
              Download Window
            </span>
          </div>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-primary">
            {duration}
          </span>
        </div>
      )}

      {/* Schedule warning */}
      {showScheduleWarning && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3"
        >
          <AlertTriangle
            size={20}
            className="shrink-0 text-amber-600"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed text-amber-800">
            The download window ends after the exam
            starts. Please verify whether this is
            intentional.
          </p>
        </div>
      )}

      {/* Download access information */}
      <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-3">
        <Info
          size={18}
          className="shrink-0 text-blue-600"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-blue-800">
          Assigned colleges will be eligible to download
          the question paper only within the configured
          download window.
        </p>
      </div>

    </section>
  );
};

export default ExamSchedule;