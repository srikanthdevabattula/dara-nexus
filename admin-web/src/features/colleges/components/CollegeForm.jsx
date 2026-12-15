import { useId, useRef, useState } from "react";

import Button from "../../../components/ui/Button";

// Default values for a new college
const INITIAL_VALUES = {
  collegeName: "",
  collegeCode: "",
  officialEmail: "",
  contactNumber: "",
  address: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
  active: true,
};

// Basic college fields
const BASIC_FIELDS = [
  {
    name: "collegeName",
    label: "College Name",
    placeholder: "Enter college name",
    required: true,
    maxLength: 255,
  },
  {
    name: "collegeCode",
    label: "College Code",
    placeholder: "Enter college code",
    required: true,
    maxLength: 255,
  },
  {
    name: "officialEmail",
    label: "Official Email",
    type: "email",
    placeholder: "admin@college.edu",
    required: true,
    maxLength: 255,
  },
  {
    name: "contactNumber",
    label: "Contact Number",
    type: "tel",
    placeholder: "Enter contact number",
    maxLength: 20,
  },
];

// Address fields
const ADDRESS_FIELDS = [
  {
    name: "city",
    label: "City",
    placeholder: "Enter city",
    maxLength: 255,
  },
  {
    name: "district",
    label: "District",
    placeholder: "Enter district",
    maxLength: 255,
  },
  {
    name: "state",
    label: "State",
    placeholder: "Enter state",
    maxLength: 255,
  },
  {
    name: "pincode",
    label: "Pincode",
    placeholder: "Enter pincode",
    inputMode: "numeric",
    maxLength: 6,
  },
];

// Prepare initial form values
const getInitialValues = (college) => {
  return Object.fromEntries(
    Object.entries(INITIAL_VALUES).map(
      ([key, defaultValue]) => [
        key,
        college?.[key] ?? defaultValue,
      ]
    )
  );
};

// Validate college form
const validateCollege = (values) => {
  const errors = {};

  if (!values.collegeName.trim()) {
    errors.collegeName = "College name is required.";
  }

  if (!values.collegeCode.trim()) {
    errors.collegeCode = "College code is required.";
  }

  if (!values.officialEmail.trim()) {
    errors.officialEmail = "Official email is required.";
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      values.officialEmail.trim()
    )
  ) {
    errors.officialEmail = "Enter a valid email address.";
  }

  // Optional contact number validation
  if (
    values.contactNumber.trim() &&
    !/^\+?[\d\s()-]{7,20}$/.test(
      values.contactNumber.trim()
    )
  ) {
    errors.contactNumber = "Enter a valid contact number.";
  }

  // Optional Indian pincode validation
  if (
    values.pincode.trim() &&
    !/^[1-9]\d{5}$/.test(values.pincode.trim())
  ) {
    errors.pincode = "Enter a valid 6-digit pincode.";
  }

  // Validate field lengths
  [...BASIC_FIELDS, ...ADDRESS_FIELDS].forEach((field) => {
    if (values[field.name].length > field.maxLength) {
      errors[field.name] =
        `Maximum ${field.maxLength} characters allowed.`;
    }
  });

  if (values.address.length > 255) {
    errors.address = "Maximum 255 characters allowed.";
  }

  return errors;
};

// Reusable input field
const FormField = ({
  field,
  value,
  error,
  onChange,
  disabled,
}) => {
  const id = useId();

  return (
    <div className="space-y-1.5">

      <label
        htmlFor={id}
        className="block text-sm font-medium text-text-primary"
      >
        {field.label}

        {field.required && (
          <span className="ml-1 text-error">*</span>
        )}
      </label>

      <input
        id={id}
        name={field.name}
        type={field.type || "text"}
        value={value}
        placeholder={field.placeholder}
        maxLength={field.maxLength}
        inputMode={field.inputMode}
        required={field.required}
        disabled={disabled}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-11 w-full rounded-lg border
          bg-white px-3 text-sm text-text-primary
          outline-none transition-colors
          focus:ring-2 focus:ring-primary/10
          disabled:cursor-not-allowed
          disabled:opacity-60
          ${
            error
              ? "border-error focus:border-error"
              : "border-border focus:border-primary"
          }`}
      />

      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-error"
        >
          {error}
        </p>
      )}

    </div>
  );
};

// Common form for adding and editing colleges
const CollegeForm = ({
  initialValues = null,
  mode = "create",
  onSubmit,
  onCancel,
  loading = false,
  serverError = null,
}) => {
  const [values, setValues] = useState(() =>
    getInitialValues(initialValues)
  );

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const addressId = useId();

  const isEdit = mode === "edit";
  const isBusy = loading || submitting;

  // Handle text inputs and checkbox changes
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear the field error when the user modifies it
    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Prevent duplicate submissions
    if (loading || submittingRef.current) return;

    const validationErrors = validateCollege(values);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidField = Object.keys(validationErrors)[0];

      event.currentTarget.elements
        .namedItem(firstInvalidField)
        ?.focus();

      return;
    }

    // Remove unnecessary spaces before sending data
    const payload = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        typeof value === "string"
          ? value.trim()
          : value,
      ])
    );

    // Prevent multiple simultaneous requests
    submittingRef.current = true;
    setSubmitting(true);

    try {
      await onSubmit(payload);
    } catch {
      // Parent component handles API errors
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isBusy}
      className="space-y-6"
    >

      {/* Basic information */}
      <div className="space-y-4">

        <h3 className="text-sm font-semibold text-primary">
          Basic Information
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {BASIC_FIELDS.map((field) => (
            <FormField
              key={field.name}
              field={field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={handleChange}
              disabled={isBusy}
            />
          ))}

        </div>

      </div>

      {/* Address information */}
      <div className="space-y-4 border-t border-border pt-5">

        <h3 className="text-sm font-semibold text-primary">
          Address Information
        </h3>

        <div className="space-y-1.5">

          <label
            htmlFor={addressId}
            className="block text-sm font-medium text-text-primary"
          >
            Address
          </label>

          <textarea
            id={addressId}
            name="address"
            value={values.address}
            onChange={handleChange}
            placeholder="Enter college address"
            rows={3}
            maxLength={255}
            disabled={isBusy}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={
              errors.address
                ? `${addressId}-error`
                : undefined
            }
            className={`w-full resize-y rounded-lg
              border bg-white px-3 py-2
              text-sm text-text-primary outline-none
              focus:ring-2 focus:ring-primary/10
              disabled:opacity-60
              ${
                errors.address
                  ? "border-error focus:border-error"
                  : "border-border focus:border-primary"
              }`}
          />

          {errors.address && (
            <p
              id={`${addressId}-error`}
              className="text-xs text-error"
            >
              {errors.address}
            </p>
          )}

        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {ADDRESS_FIELDS.map((field) => (
            <FormField
              key={field.name}
              field={field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={handleChange}
              disabled={isBusy}
            />
          ))}

        </div>

      </div>

      {/* College status */}
      <div className="flex items-center justify-between
                      gap-4 border-t border-border pt-5">

        <div>
          <h3 className="text-sm font-medium text-text-primary">
            College Status
          </h3>

          <p className="mt-1 text-xs text-text-secondary">
            Set the college as active or inactive.
          </p>
        </div>

        <label className="flex items-center gap-2">

          <input
            type="checkbox"
            name="active"
            checked={values.active}
            onChange={handleChange}
            disabled={isBusy}
            className="h-4 w-4 accent-primary"
          />

          <span className="text-sm font-medium text-text-primary">
            {values.active ? "Active" : "Inactive"}
          </span>

        </label>

      </div>

      {/* Backend error message */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200
                     bg-red-50 p-3 text-sm text-error"
        >
          {serverError}
        </div>
      )}

      {/* Form action buttons */}
      <div className="flex flex-wrap justify-end
                      gap-3 border-t border-border pt-5">

        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isBusy}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={isBusy}
          disabled={isBusy}
        >
          {isEdit ? "Save Changes" : "Add College"}
        </Button>

      </div>

    </form>
  );
};

export default CollegeForm;