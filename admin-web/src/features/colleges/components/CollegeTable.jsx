import {
  Eye,
  Pencil,
  Trash2,
  GraduationCap,
} from "lucide-react";

// Reusable college table component
const CollegeTable = ({
  colleges = [],
  onView,
  onEdit,
  onDelete,
  disabled = false,
}) => {
  // Common action button styles
  const actionButtonClass = `
    inline-flex items-center justify-center
    rounded-lg p-2 transition-colors
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-primary
    disabled:cursor-not-allowed
    disabled:opacity-50
  `;

  return (
    <div className="w-full overflow-x-auto">

      <table className="w-full min-w-[900px] text-left text-sm">

        {/* Table heading */}
        <thead className="border-b border-border bg-slate-50">

          <tr className="text-text-secondary">

            <th scope="col" className="px-5 py-4 font-semibold">
              College Name
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              College Code
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              Official Email
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              City
            </th>

            <th scope="col" className="px-5 py-4 font-semibold">
              Status
            </th>

            <th
              scope="col"
              className="px-5 py-4 text-right font-semibold"
            >
              Actions
            </th>

          </tr>

        </thead>

        {/* Table body */}
        <tbody className="divide-y divide-border">

          {colleges.length === 0 ? (

            <tr>
              <td
                colSpan={6}
                className="px-5 py-12 text-center text-text-secondary"
              >
                No colleges found.
              </td>
            </tr>

          ) : (

            colleges.map((college) => (

              <tr
                key={college.id}
                className="transition-colors hover:bg-slate-50"
              >

                {/* College name */}
                <td className="px-5 py-4">

                  <div className="flex items-center gap-3">

                    <div className="shrink-0 rounded-lg bg-blue-50 p-2 text-primary">
                      <GraduationCap
                        size={20}
                        aria-hidden="true"
                      />
                    </div>

                    <span className="font-medium text-text-primary">
                      {college.collegeName}
                    </span>

                  </div>

                </td>

                {/* College code */}
                <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                  {college.collegeCode}
                </td>

                {/* Official email */}
                <td className="px-5 py-4 text-text-secondary">
                  {college.officialEmail}
                </td>

                {/* City */}
                <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                  {college.city || "—"}
                </td>

                {/* College status */}
                <td className="px-5 py-4">

                  <span
                    className={`inline-flex rounded-full
                      px-3 py-1 text-xs font-medium
                      ${
                        college.active === true
                          ? "bg-green-50 text-green-700"
                          : college.active === false
                            ? "bg-slate-100 text-slate-600"
                            : "bg-amber-50 text-amber-700"
                      }
                    `}
                  >
                    {college.active === true
                      ? "Active"
                      : college.active === false
                        ? "Inactive"
                        : "Unknown"}
                  </span>

                </td>

                {/* Action buttons */}
                <td className="px-5 py-4">

                  <div className="flex items-center justify-end gap-1">

                    {/* View college */}
                    <button
                      type="button"
                      title="View college"
                      aria-label={`View ${college.collegeName}`}
                      disabled={disabled || !onView}
                      onClick={() => onView?.(college.id)}
                      className={`${actionButtonClass}
                        text-primary hover:bg-blue-50`}
                    >
                      <Eye size={18} aria-hidden="true" />
                    </button>

                    {/* Edit college */}
                    <button
                      type="button"
                      title="Edit college"
                      aria-label={`Edit ${college.collegeName}`}
                      disabled={disabled || !onEdit}
                      onClick={() => onEdit?.(college.id)}
                      className={`${actionButtonClass}
                        text-primary hover:bg-blue-50`}
                    >
                      <Pencil size={18} aria-hidden="true" />
                    </button>

                    {/* Delete college */}
                    <button
                      type="button"
                      title="Delete college"
                      aria-label={`Delete ${college.collegeName}`}
                      disabled={disabled || !onDelete}
                      onClick={() => onDelete?.(college)}
                      className={`${actionButtonClass}
                        text-error hover:bg-red-50`}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>

                  </div>

                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>
  );
};

export default CollegeTable;