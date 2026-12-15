import toast from "react-hot-toast";
import { AlertCircle, RefreshCw } from "lucide-react";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Loader from "../../../components/ui/Loader";

import CollegeForm from "./CollegeForm";
import useColleges from "../hooks/useColleges";

const EditCollegeModal = ({
  open = false,
  collegeId = null,
  onClose,
  onSuccess,
}) => {
  const {
    selectedCollege,
    detailsLoading,
    detailsError,
    updating,
    actionError,
    getCollege,
    updateCollege,
    resetErrors,
  } = useColleges();

  // Ensure the selected college matches the requested ID
  const college =
    selectedCollege?.id === collegeId
      ? selectedCollege
      : null;

  // Close the modal
  const handleClose = () => {
    if (updating) return;

    resetErrors();
    onClose();
  };

  // Retry fetching college details
  const handleRetry = async () => {
    if (collegeId == null || detailsLoading) return;

    try {
      await getCollege(collegeId);
    } catch {
      // Redux handles API errors
    }
  };

  // Update college details
  const handleUpdateCollege = async (collegeData) => {
    if (collegeId == null || !college) return;

    resetErrors();

    // PUT /api/v1/colleges/{id}
    const updatedCollege = await updateCollege(
      collegeId,
      collegeData
    );

    toast.success("College updated successfully.");

    resetErrors();
    onClose();

    onSuccess?.(updatedCollege);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit College"
      description="Update registered college information."
      size="lg"
      loading={updating}
      closeOnBackdrop={false}
    >
      {detailsLoading ? (
        <div className="flex min-h-48 items-center justify-center">
          <Loader message="Loading college details..." />
        </div>
      ) : detailsError || !college ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
          <AlertCircle
            size={36}
            className="text-error"
            aria-hidden="true"
          />

          <p className="font-medium text-text-primary">
            Unable to load college details
          </p>

          <p className="text-sm text-text-secondary">
            {detailsError || "College details are unavailable."}
          </p>

          <Button
            variant="outline"
            onClick={handleRetry}
          >
            <RefreshCw size={16} />
            Try again
          </Button>
        </div>
      ) : (
        <CollegeForm
          key={college.id}
          mode="edit"
          initialValues={college}
          onSubmit={handleUpdateCollege}
          onCancel={handleClose}
          loading={updating}
          serverError={actionError}
        />
      )}
    </Modal>
  );
};

export default EditCollegeModal;