import { Plus } from "lucide-react";
import Button from "../../../components/ui/Button";

// College page heading and registration button
const CollegeListHeader = ({
  onAdd,
  disabled = false,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row
                    sm:items-center sm:justify-between">

      <div>
        <h1 className="text-2xl font-semibold text-text-primary">
          Colleges
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          Manage registered colleges and their details.
        </p>
      </div>

      <Button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        className="shrink-0"
      >
        <Plus size={18} aria-hidden="true" />
        Add College
      </Button>

    </div>
  );
};

export default CollegeListHeader;