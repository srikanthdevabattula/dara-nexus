import Modal from "../../../components/ui/Modal";
import ExamForm from "./ExamForm";

const CreateExamModal = ({
  open = false,
  onClose,
  onSubmit,

  // College data
  colleges = [],
  collegesLoading = false,
  collegesError = null,
  onRetryColleges,

  // API operation state
  loading = false,
  error = null,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Exam"
      description="Configure an examination, upload its question paper and assign eligible colleges."
      size="xl"
      loading={loading}
      closeOnBackdrop={false}
    >
      {open && (
        <ExamForm
          mode="create"

          // College data
          colleges={colleges}
          collegesLoading={collegesLoading}
          collegesError={collegesError}
          onRetryColleges={onRetryColleges}

          // Form operations
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
          serverError={error}
        />
      )}
    </Modal>
  );
};

export default CreateExamModal;