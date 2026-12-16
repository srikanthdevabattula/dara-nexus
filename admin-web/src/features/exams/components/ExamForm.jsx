import { useState, useRef } from "react";
import { FileText, Save, Plus } from "lucide-react";

import Button from "../../../components/ui/Button";

import ExamSchedule from "./ExamSchedule";
import ExamFileUpload from "./ExamFileUpload";
import CollegeSelector from "./CollegeSelector";

// Default form values
const DEFAULT_VALUES = {
  examName: "",
  examCode: "",
  subjectName: "",
  subjectCode: "",
  examDate: "",
  downloadStart: "",
  downloadEnd: "",
  collegeIds: [],
};

// Exam detail fields
const EXAM_FIELDS = [
  {
    name: "examName",
    label: "Exam Name",
    placeholder: "Enter exam name",
  },
  {
    name: "examCode",
    label: "Exam Code",
    placeholder: "e.g. CSE202601",
  },
  {
    name: "subjectName",
    label: "Subject Name",
    placeholder: "Enter subject name",
  },
  {
    name: "subjectCode",
    label: "Subject Code",
    placeholder: "e.g. CS301",
  },
];

// Maximum PDF size
const MAX_FILE_SIZE = 20 * 1024 * 1024;

// Shared input styling
const inputClass =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50";

const ExamForm = ({
  initialValues = {},
  mode = "create",

  // College data
  colleges = [],
  collegesLoading = false,
  collegesError = null,
  onRetryColleges,

  // Form operations
  onSubmit,
  onCancel,
  loading = false,
  serverError = null,
}) => {
  const isEdit = mode === "edit";

  // Initialize form state
  const [formData, setFormData] = useState(() => ({
    ...DEFAULT_VALUES,
    ...initialValues,
    collegeIds: initialValues.collegeIds ?? [],
  }));

  // Selected question paper
  const [file, setFile] = useState(null);

  // Validation errors
  const [errors, setErrors] = useState({});

  // Prevent duplicate submissions
  const submittingRef = useRef(false);

  // Active college IDs
  const activeCollegeIds = new Set(
    colleges
      .filter((college) => college.active === true)
      .map((college) => Number(college.id))
  );

  // Update form field
  const handleChange = (name, value) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  };

  // Update selected PDF
  const handleFileChange = (selectedFile) => {
    setFile(selectedFile);

    setErrors((previous) => ({
      ...previous,
      file: undefined,
    }));
  };

  // Update selected colleges
  const handleCollegeChange = (collegeIds) => {
    handleChange(
      "collegeIds",
      [...new Set(collegeIds.map(Number))]
    );
  };

  // Validate complete exam form
  const validateForm = () => {
    const nextErrors = {};

    // Validate exam details
    EXAM_FIELDS.forEach(({ name, label }) => {
      if (!formData[name]?.trim()) {
        nextErrors[name] = `${label} is required.`;
      }
    });

    // Validate required schedule fields
    if (!formData.examDate) {
      nextErrors.examDate =
        "Exam date and time are required.";
    }

    if (!formData.downloadStart) {
      nextErrors.downloadStart =
        "Download start time is required.";
    }

    if (!formData.downloadEnd) {
      nextErrors.downloadEnd =
        "Download end time is required.";
    }

    // Convert dates for comparison
    const examDate = new Date(
      formData.examDate
    ).getTime();

    const downloadStart = new Date(
      formData.downloadStart
    ).getTime();

    const downloadEnd = new Date(
      formData.downloadEnd
    ).getTime();

    // Exam date must be in the future
    if (formData.examDate) {
      if (!Number.isFinite(examDate)) {
        nextErrors.examDate =
          "Enter a valid exam date.";
      } else if (examDate <= Date.now()) {
        nextErrors.examDate =
          "Exam date must be in the future.";
      }
    }

    // Validate download start
    if (
      formData.downloadStart &&
      !Number.isFinite(downloadStart)
    ) {
      nextErrors.downloadStart =
        "Enter a valid download start time.";
    }

    // Validate download end
    if (
      formData.downloadEnd &&
      !Number.isFinite(downloadEnd)
    ) {
      nextErrors.downloadEnd =
        "Enter a valid download end time.";
    }

    // Validate download window
    if (
      Number.isFinite(downloadStart) &&
      Number.isFinite(downloadEnd) &&
      downloadStart >= downloadEnd
    ) {
      nextErrors.downloadEnd =
        "Download end must be after download start.";
    }

    // Validate selected colleges
    const selectedIds = formData.collegeIds.map(Number);

    if (collegesLoading) {
      nextErrors.collegeIds =
        "Please wait until colleges are loaded.";
    } else if (collegesError) {
      nextErrors.collegeIds =
        "Unable to verify eligible colleges.";
    } else if (selectedIds.length === 0) {
      nextErrors.collegeIds =
        "Select at least one eligible college.";
    } else if (
      selectedIds.some(
        (id) => !activeCollegeIds.has(id)
      )
    ) {
      nextErrors.collegeIds =
        "Remove inactive or unavailable colleges.";
    } else if (
      new Set(selectedIds).size !== selectedIds.length
    ) {
      nextErrors.collegeIds =
        "Duplicate colleges are not allowed.";
    }

    // PDF is required during creation
    if (!isEdit && !file) {
      nextErrors.file =
        "Question paper PDF is required.";
    }

    // Validate selected PDF
    if (file) {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        nextErrors.file =
          "Only PDF files are allowed.";
      } else if (file.size === 0) {
        nextErrors.file =
          "The selected PDF is empty.";
      } else if (file.size > MAX_FILE_SIZE) {
        nextErrors.file =
          "PDF size must not exceed 20 MB.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // Submit exam form
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      loading ||
      collegesLoading ||
      collegesError ||
      submittingRef.current
    ) {
      return;
    }

    if (!validateForm()) return;

    submittingRef.current = true;

    // Prepare backend request
    const examData = {
      examName: formData.examName.trim(),
      examCode: formData.examCode.trim(),
      subjectName: formData.subjectName.trim(),
      subjectCode: formData.subjectCode.trim(),
      examDate: formData.examDate,
      downloadStart: formData.downloadStart,
      downloadEnd: formData.downloadEnd,
      collegeIds: formData.collegeIds.map(Number),
    };

    try {
      await onSubmit(examData, file);
    } catch {
      // API errors are handled by the parent
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      noValidate
    >
      {/* Backend error */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      {/* Section 1: Exam details */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText
            size={20}
            className="text-primary"
            aria-hidden="true"
          />

          <h3 className="font-semibold text-text-primary">
            Exam Details
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {EXAM_FIELDS.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={`exam-${field.name}`}
                className="mb-2 block text-sm font-medium text-text-secondary"
              >
                {field.label}

                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <input
                id={`exam-${field.name}`}
                name={field.name}
                type="text"
                value={formData[field.name]}
                placeholder={field.placeholder}
                onChange={(event) =>
                  handleChange(
                    field.name,
                    event.target.value
                  )
                }
                disabled={loading}
                required
                aria-invalid={Boolean(errors[field.name])}
                aria-describedby={
                  errors[field.name]
                    ? `error-${field.name}`
                    : undefined
                }
                className={`${inputClass} ${
                  errors[field.name]
                    ? "border-red-500"
                    : "border-border"
                }`}
              />

              {errors[field.name] && (
                <p
                  id={`error-${field.name}`}
                  className="mt-1 text-xs text-red-600"
                >
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Exam schedule */}
      <div className="border-t border-border pt-6">
        <ExamSchedule
          values={formData}
          errors={errors}
          onChange={handleChange}
          disabled={loading}
        />
      </div>

      {/* Section 3: Question paper upload */}
      <div className="border-t border-border pt-6">
        <ExamFileUpload
          file={file}
          onFileChange={handleFileChange}
          error={errors.file}
          disabled={loading}
          isEdit={isEdit}
        />
      </div>

      {/* Section 4: Eligible colleges */}
      <div className="border-t border-border pt-6">
        <CollegeSelector
          colleges={colleges}
          selectedIds={formData.collegeIds}
          onChange={handleCollegeChange}
          loading={collegesLoading}
          disabled={loading}
          error={errors.collegeIds}
          collegesError={collegesError}
          onRetry={onRetryColleges}
        />
      </div>

      {/* Form actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={
            loading ||
            collegesLoading ||
            Boolean(collegesError)
          }
        >
          {isEdit ? (
            <Save size={18} aria-hidden="true" />
          ) : (
            <Plus size={18} aria-hidden="true" />
          )}

          {isEdit ? "Save Changes" : "Create Exam"}
        </Button>
      </div>
    </form>
  );
};

export default ExamForm;