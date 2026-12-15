import { useMemo } from "react";
import {
  GraduationCap,
  CheckCircle2,
  MinusCircle,
} from "lucide-react";

// Display college statistics
const CollegeStats = ({
  colleges = [],
  loading = false,
  error = null,
}) => {
  // Calculate statistics when college data changes
  const statistics = useMemo(() => {
    const total = colleges.length;

    const active = colleges.filter(
      (college) => college.active === true
    ).length;

    const inactive = colleges.filter(
      (college) => college.active === false
    ).length;

    return [
      {
        id: "total",
        label: "Total Colleges",
        value: total,
        icon: GraduationCap,
        iconClass: "bg-blue-50 text-primary",
        valueClass: "text-primary",
      },
      {
        id: "active",
        label: "Active Colleges",
        value: active,
        icon: CheckCircle2,
        iconClass: "bg-green-50 text-success",
        valueClass: "text-success",
      },
      {
        id: "inactive",
        label: "Inactive Colleges",
        value: inactive,
        icon: MinusCircle,
        iconClass: "bg-slate-100 text-slate-500",
        valueClass: "text-slate-500",
      },
    ];
  }, [colleges]);

  return (
    <div className="grid grid-cols-1 gap-4
                    sm:grid-cols-2 xl:grid-cols-3">
      {statistics.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.id}
            className="rounded-xl border border-border
                       bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-secondary">
                {item.label}
              </p>

              <div className={`rounded-lg p-3 ${item.iconClass}`}>
                <Icon size={22} aria-hidden="true" />
              </div>
            </div>

            <p className={`mt-3 text-3xl font-bold ${item.valueClass}`}>
              {loading || error ? "—" : item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default CollegeStats;