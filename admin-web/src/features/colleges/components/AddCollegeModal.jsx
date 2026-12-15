import toast from "react-hot-toast";

import Modal from "../../../components/ui/Modal";
import CollegeForm from "./CollegeForm";

import useColleges from "../hooks/useColleges";

// Modal for registering a new college
const AddCollegeModal = ({
  open = false,
  onClose,
  onSuccess,
}) => {
  // Retrieve college actions and state from Redux
  const {
    createCollege,
    creating,
    actionError,
    resetErrors,
  } = useColleges();

  // Close the modal and clear previous errors
  const handleClose = () => {
    // Prevent closing during API submission
    if (creating) return;

    resetErrors();
    onClose();
  };

  // Submit college registration data
  const handleCreateCollege = async (collegeData) => {
    // Clear previous API errors
    resetErrors();

    let newCollege;

    try {
      // Call POST /api/v1/colleges
      newCollege = await createCollege(collegeData);
    } catch (error) {
      // Redux stores the error in actionError
      // CollegeForm displays the error message
      throw error;
    }

    // Display success notification
    toast.success("College registered successfully.");

    // Clear previous errors
    resetErrors();

    // Close the modal after successful registration
    onClose();

    // Notify the parent component
    onSuccess?.(newCollege);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add College"
      description="Enter the details to register a new college."
      size="lg"
      loading={creating}
      closeOnBackdrop={false}
    >
      <CollegeForm
        mode="create"
        onSubmit={handleCreateCollege}
        onCancel={handleClose}
        loading={creating}
        serverError={actionError}
      />
    </Modal>
  );
};

export default AddCollegeModal;