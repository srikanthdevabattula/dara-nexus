import { Plus } from "lucide-react";
import Button from "../../../components/ui/Button";

const ExamListHeader = ({
  onCreateExam,
  disabled = false,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

      {/* Page heading and description */}
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">
          Exam Management
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          Manage question papers, exam schedules and eligible colleges.
        </p>
      </div>

      {/* Create Exam button */}
      <Button
        variant="primary"
        onClick={onCreateExam}
        disabled={disabled}
        className="w-full sm:w-auto"
      >
        <Plus size={18} aria-hidden="true" />
        Create Exam
      </Button>

    </div>
  );
};

export default ExamListHeader;