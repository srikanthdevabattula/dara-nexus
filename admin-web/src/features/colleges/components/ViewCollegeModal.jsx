import {
  GraduationCap,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Loader from "../../../components/ui/Loader";

import useColleges from "../hooks/useColleges";

// Format backend date and time
const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

// Reusable read-only information field
const DetailField = ({ label, value }) => {
  return (
    <div className="min-w-0 space-y-1">

      <dt className="text-xs font-medium text-text-secondary">
        {label}
      </dt>

      <dd className="break-words text-sm font-medium
                     text-text-primary">
        {value ?? "—"}
      </dd>

    </div>
  );
};

// View complete college information
const ViewCollegeModal = ({
  open = false,
  collegeId = null,
  onClose,
}) => {
  // Retrieve college details from Redux
  const {
    selectedCollege,
    detailsLoading,
    detailsError,
    getCollege,
  } = useColleges();

  // Ensure details belong to the requested college
  const college =
    selectedCollege?.id === collegeId
      ? selectedCollege
      : null;

  // Retry fetching college details
  const handleRetry = async () => {
    if (collegeId == null || detailsLoading) return;

    try {
      await getCollege(collegeId);
    } catch {
      // Redux handles API errors
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="College Details"
      description="View registered college information."
      size="lg"
    >

      {/* Loading state */}
      {detailsLoading ? (
        <div className="flex min-h-56 items-center
                        justify-center">

          <Loader
            size="lg"
            message="Loading college details..."
          />

        </div>

      /* Error state */
      ) : detailsError ? (
        <div className="flex min-h-56 flex-col
                        items-center justify-center
                        gap-3 text-center">

          <AlertCircle
            size={36}
            className="text-error"
            aria-hidden="true"
          />

          <h3 className="font-semibold text-text-primary">
            Unable to load college details
          </h3>

          <p className="text-sm text-text-secondary">
            {detailsError}
          </p>

          <Button
            variant="outline"
            onClick={handleRetry}
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </Button>

        </div>

      /* College details */
      ) : college ? (
        <div className="space-y-6">

          {/* College overview */}
          <div className="flex flex-wrap items-center
                          gap-4 rounded-xl border
                          border-border bg-slate-50 p-4">

            <div className="shrink-0 rounded-lg
                            bg-blue-50 p-3 text-primary">

              <GraduationCap
                size={28}
                aria-hidden="true"
              />

            </div>

            <div className="min-w-0 flex-1">

              <h3 className="break-words text-lg
                             font-semibold text-text-primary">
                {college.collegeName}
              </h3>

              <p className="mt-1 text-sm text-text-secondary">
                {college.collegeCode}
              </p>

            </div>

            {/* College status */}
            <span
              className={`rounded-full px-3 py-1
                text-xs font-medium ${
                  college.active === true
                    ? "bg-green-100 text-green-700"
                    : college.active === false
                      ? "bg-slate-200 text-slate-600"
                      : "bg-amber-50 text-amber-700"
                }`}
            >
              {college.active === true
                ? "Active"
                : college.active === false
                  ? "Inactive"
                  : "Unknown"}
            </span>

          </div>

          {/* Basic information */}
          <div className="space-y-4">

            <h3 className="text-sm font-semibold text-primary">
              Basic Information
            </h3>

            <dl className="grid grid-cols-1 gap-4
                           sm:grid-cols-2">

              <DetailField
                label="College ID"
                value={college.id}
              />

              <DetailField
                label="College Code"
                value={college.collegeCode || "—"}
              />

              <DetailField
                label="Official Email"
                value={college.officialEmail || "—"}
              />

              <DetailField
                label="Contact Number"
                value={college.contactNumber || "—"}
              />

            </dl>

          </div>

          {/* Address information */}
          <div className="space-y-4 border-t
                          border-border pt-5">

            <h3 className="text-sm font-semibold text-primary">
              Address Information
            </h3>

            <dl className="space-y-4">

              <DetailField
                label="Address"
                value={college.address || "—"}
              />

              <div className="grid grid-cols-1 gap-4
                              sm:grid-cols-2">

                <DetailField
                  label="City"
                  value={college.city || "—"}
                />

                <DetailField
                  label="District"
                  value={college.district || "—"}
                />

                <DetailField
                  label="State"
                  value={college.state || "—"}
                />

                <DetailField
                  label="Pincode"
                  value={college.pincode || "—"}
                />

              </div>

            </dl>

          </div>

          {/* Record information */}
          <div className="space-y-4 border-t
                          border-border pt-5">

            <h3 className="text-sm font-semibold text-primary">
              Record Information
            </h3>

            <dl className="grid grid-cols-1 gap-4
                           sm:grid-cols-2">

              <DetailField
                label="Created At"
                value={formatDateTime(college.createdAt)}
              />

              <DetailField
                label="Last Updated"
                value={formatDateTime(college.updatedAt)}
              />

            </dl>

          </div>

        </div>

      /* Missing college details */
      ) : (
        <div className="flex min-h-40 flex-col
                        items-center justify-center gap-3">

          <p className="text-sm text-text-secondary">
            College details are unavailable.
          </p>

          <Button
            variant="outline"
            onClick={handleRetry}
            disabled={collegeId == null}
          >
            Try again
          </Button>

        </div>
      )}

      {/* Modal footer */}
      <div className="mt-6 flex justify-end
                      border-t border-border pt-5">

        <Button
          type="button"
          onClick={onClose}
        >
          Close
        </Button>

      </div>

    </Modal>
  );
};

export default ViewCollegeModal;