import toast from "react-hot-toast";
import { AlertTriangle } from "lucide-react";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import useColleges from "../hooks/useColleges";

const DeleteCollegeModal = ({
  open = false,
  college = null,
  onClose,
  onSuccess,
}) => {
  const {
    deleteCollege,
    deleting,
    actionError,
    resetErrors,
  } = useColleges();

  // Prevent closing during deletion
  const handleClose = () => {
    if (deleting) return;

    resetErrors();
    onClose();
  };

  // Delete selected college
  const handleDelete = async () => {
    if (college?.id == null || deleting) return;

    resetErrors();

    try {
      // DELETE /api/v1/colleges/{id}
      await deleteCollege(college.id);
    } catch {
      // Redux handles API errors
      return;
    }

    toast.success("College deleted successfully.");

    resetErrors();
    onClose();

    onSuccess?.(college.id);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Delete College"
      description="Confirm permanent deletion."
      size="md"
      loading={deleting}
      closeOnBackdrop={false}
    >
      <div className="space-y-5">

        {/* Warning icon */}
        <div className="flex h-12 w-12 items-center
                        justify-center rounded-full
                        bg-red-100 text-red-600">
          <AlertTriangle size={24} aria-hidden="true" />
        </div>

        {/* Confirmation message */}
        <div className="space-y-2">
          <p className="font-medium text-text-primary">
            Are you sure you want to delete this college?
          </p>

          <p className="text-sm text-text-secondary">
            This action is permanent and cannot be undone.
          </p>
        </div>

        {/* Selected college details */}
        {college && (
          <div className="space-y-1 rounded-lg border
                          border-border bg-slate-50 p-4">

            <p className="font-semibold text-text-primary">
              {college.collegeName}
            </p>

            <p className="text-sm text-text-secondary">
              Code: {college.collegeCode}
            </p>

            <p className="break-all text-sm text-text-secondary">
              {college.officialEmail}
            </p>

          </div>
        )}

        {/* API error message */}
        {actionError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200
                       bg-red-50 p-3 text-sm text-red-700"
          >
            {actionError}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex justify-end gap-3
                        border-t border-border pt-4">

          <Button
            variant="outline"
            onClick={handleClose}
            disabled={deleting}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={handleDelete}
            loading={deleting}
            disabled={!college}
          >
            Delete College
          </Button>

        </div>
      </div>
    </Modal>
  );
};

export default DeleteCollegeModal;