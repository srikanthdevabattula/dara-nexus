import {
  FileText,
  CalendarClock,
  FileCheck,
  CircleX,
} from "lucide-react";

const ExamStats = ({
  stats = {},
  loading = false,
}) => {
  // Configure reusable statistics cards
  const statCards = [
    {
      id: "total",
      label: "Total Exams",
      value: stats.total,
      icon: FileText,
      iconClass: "bg-blue-50 text-primary",
    },
    {
      id: "scheduled",
      label: "Scheduled",
      value: stats.scheduled,
      icon: CalendarClock,
      iconClass: "bg-blue-100 text-blue-600",
    },
    {
      id: "released",
      label: "Released",
      value: stats.released,
      icon: FileCheck,
      iconClass: "bg-green-100 text-green-600",
    },
    {
      id: "cancelled",
      label: "Cancelled",
      value: stats.cancelled,
      icon: CircleX,
      iconClass: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-busy={loading}
    >
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.id}
            className="rounded-xl border border-border bg-white p-5"
          >
            <div className="flex items-center justify-between gap-3">

              {/* Statistics label and value */}
              <div className="min-w-0">
                <p className="text-sm font-medium text-text-secondary">
                  {stat.label}
                </p>

                {loading ? (
                  <div
                    className="mt-2 h-8 w-16 animate-pulse rounded bg-slate-200"
                    aria-label="Loading statistics"
                  />
                ) : (
                  <p className="mt-2 text-3xl font-semibold text-text-primary">
                    {stat.value ?? "—"}
                  </p>
                )}
              </div>

              {/* Statistics icon */}
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${stat.iconClass}`}
              >
                <Icon size={24} aria-hidden="true" />
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ExamStats;