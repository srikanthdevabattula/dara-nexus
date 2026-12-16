import { useState, useRef, useId } from "react";
import {
  CloudUpload,
  FileText,
  FileCheck,
  Trash2,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import Button from "../../../components/ui/Button";

// Maximum allowed PDF size
const MAX_FILE_SIZE = 20 * 1024 * 1024;

// Format file size for display
const formatFileSize = (bytes) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const ExamFileUpload = ({
  file = null,
  onFileChange,
  error = null,
  disabled = false,
  isEdit = false,
}) => {
  // Reference to the hidden file input
  const fileInputRef = useRef(null);

  // Unique ID for accessibility
  const errorId = useId();

  // Drag-and-drop state
  const [isDragging, setIsDragging] = useState(false);

  // Local file validation error
  const [localError, setLocalError] = useState(null);

  const displayError = localError || error;

  // Validate and select a PDF
  const selectFile = (selectedFile) => {
    if (disabled || !selectedFile) return;

    setLocalError(null);

    // Validate file extension
    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setLocalError("Only PDF files are allowed.");
      return;
    }

    // Reject empty files
    if (selectedFile.size === 0) {
      setLocalError("The selected PDF is empty.");
      return;
    }

    // Validate maximum file size
    if (selectedFile.size > MAX_FILE_SIZE) {
      setLocalError("PDF size must not exceed 20 MB.");
      return;
    }

    // Send valid file to the parent form
    onFileChange(selectedFile);
  };

  // Open the system file picker
  const handleBrowse = () => {
    if (disabled) return;

    fileInputRef.current?.click();
  };

  // Handle file selection
  const handleInputChange = (event) => {
    const selectedFile = event.target.files?.[0];

    selectFile(selectedFile);

    // Allow selecting the same file again
    event.target.value = "";
  };

  // Handle drag over
  const handleDragOver = (event) => {
    event.preventDefault();

    if (disabled) return;

    event.dataTransfer.dropEffect = "copy";

    setIsDragging(true);
  };

  // Handle drag leave
  const handleDragLeave = (event) => {
    event.preventDefault();

    setIsDragging(false);
  };

  // Handle dropped files
  const handleDrop = (event) => {
    event.preventDefault();

    setIsDragging(false);

    if (disabled) return;

    const droppedFiles = event.dataTransfer.files;

    // Allow only one question paper
    if (droppedFiles.length !== 1) {
      setLocalError("Please select only one PDF file.");
      return;
    }

    selectFile(droppedFiles[0]);
  };

  // Remove selected PDF
  const handleRemove = () => {
    if (disabled) return;

    onFileChange(null);

    setLocalError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="space-y-4">

      {/* Section heading */}
      <div className="flex items-center gap-2">
        <CloudUpload
          size={20}
          className="text-primary"
          aria-hidden="true"
        />

        <h3 className="font-semibold text-text-primary">
          Question Paper

          {!isEdit && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </h3>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleInputChange}
        disabled={disabled}
        className="hidden"
        aria-label="Select question paper PDF"
      />

      {/* Existing paper information in edit mode */}
      {isEdit && !file && (
        <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
          <FileCheck
            size={24}
            className="shrink-0 text-green-600"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-medium text-green-800">
              Existing question paper
            </p>

            <p className="mt-1 text-xs text-green-700">
              Upload a new PDF only if you want to
              replace the existing question paper.
            </p>
          </div>
        </div>
      )}

      {/* Selected file preview */}
      {file ? (
        <div className="space-y-4 rounded-xl border border-border bg-white p-4">

          <div className="flex items-center gap-3">

            {/* PDF icon */}
            <div className="rounded-lg bg-red-50 p-3">
              <FileText
                size={28}
                className="text-red-600"
                aria-hidden="true"
              />
            </div>

            {/* File information */}
            <div className="min-w-0 flex-1">
              <p
                title={file.name}
                className="truncate text-sm font-medium text-text-primary"
              >
                {file.name}
              </p>

              <p className="mt-1 text-xs text-text-secondary">
                {formatFileSize(file.size)} · PDF selected
              </p>
            </div>

            {/* Remove selected file */}
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              title="Remove PDF"
              aria-label="Remove selected PDF"
              className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>

          </div>

          {/* Replace selected PDF */}
          <Button
            type="button"
            variant="outline"
            onClick={handleBrowse}
            disabled={disabled}
            fullWidth
          >
            <RefreshCw size={16} aria-hidden="true" />
            Replace PDF
          </Button>
        </div>
      ) : (

        /* Drag-and-drop upload area */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
            disabled
              ? "cursor-not-allowed opacity-50"
              : ""
          } ${
            displayError
              ? "border-red-400 bg-red-50"
              : isDragging
                ? "border-primary bg-blue-50"
                : "border-border bg-slate-50"
          }`}
        >
          <div className="rounded-full bg-blue-100 p-4">
            <CloudUpload
              size={32}
              className="text-primary"
              aria-hidden="true"
            />
          </div>

          <p className="text-sm font-semibold text-text-primary">
            {isDragging
              ? "Drop your PDF here"
              : "Click to upload or drag and drop"}
          </p>

          <p className="text-xs text-text-secondary">
            PDF files only · Maximum 20 MB
          </p>

          <Button
            type="button"
            variant="primary"
            onClick={handleBrowse}
            disabled={disabled}
            aria-describedby={
              displayError ? errorId : undefined
            }
          >
            Browse Files
          </Button>
        </div>
      )}

      {/* File validation error */}
      {displayError && (
        <div
          id={errorId}
          role="alert"
          className="flex items-start gap-2 text-sm text-red-600"
        >
          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <p>{displayError}</p>
        </div>
      )}

      {/* Encryption information */}
      <div className="flex items-start gap-3 rounded-lg bg-green-50 p-3">
        <ShieldCheck
          size={20}
          className="shrink-0 text-green-600"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-green-800">
          Question papers are encrypted using
          AES-256-GCM on the server after submission.
        </p>
      </div>

    </section>
  );
};

export default ExamFileUpload;