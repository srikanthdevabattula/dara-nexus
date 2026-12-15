import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

// Supported modal sizes
const MODAL_SIZES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

// Reusable modal component
const Modal = ({
  open = false,
  onClose,
  title,
  description,
  children,
  size = "lg",
  loading = false,
  closeOnBackdrop = true,
}) => {
  const dialogRef = useRef(null);

  const titleId = useId();
  const descriptionId = useId();

  // Synchronize native dialog with React state
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Close modal only when no operation is running
  const handleClose = () => {
    if (loading) return;

    onClose?.();
  };

  // Handle Escape key
  const handleCancel = (event) => {
    event.preventDefault();

    handleClose();
  };

  // Handle clicks outside the modal
  const handleBackdropClick = (event) => {
    if (
      closeOnBackdrop &&
      event.target === event.currentTarget
    ) {
      handleClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={
        description ? descriptionId : undefined
      }
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className={`
        fixed inset-0 m-auto
        w-[calc(100%-2rem)]
        max-h-[90dvh]
        overflow-hidden
        rounded-xl border-0
        bg-white p-0 shadow-xl
        backdrop:bg-black/50
        ${MODAL_SIZES[size] || MODAL_SIZES.lg}
      `}
    >

      {/* Modal container */}
      <div className="flex max-h-[90dvh] flex-col">

        {/* Modal header */}
        <div
          className="flex shrink-0 items-start
                     justify-between gap-4 border-b
                     border-border px-6 py-5"
        >

          <div>

            <h2
              id={titleId}
              className="text-lg font-semibold
                         text-text-primary"
            >
              {title}
            </h2>

            {description && (
              <p
                id={descriptionId}
                className="mt-1 text-sm text-text-secondary"
              >
                {description}
              </p>
            )}

          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close modal"
            className="shrink-0 rounded-lg p-2
                       text-text-secondary
                       transition-colors
                       hover:bg-slate-100
                       hover:text-text-primary
                       focus-visible:outline-2
                       focus-visible:outline-primary
                       disabled:cursor-not-allowed
                       disabled:opacity-40"
          >
            <X size={20} aria-hidden="true" />
          </button>

        </div>

        {/* Scrollable modal content */}
        <div
          className="min-h-0 flex-1
                     overflow-y-auto
                     overscroll-contain
                     p-4 sm:p-6"
        >
          {open ? children : null}
        </div>

      </div>

    </dialog>
  );
};

export default Modal;