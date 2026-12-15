import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

// Reusable pagination component
const Pagination = ({
  currentPage = 1,
  pageSize = 10,
  totalItems = 0,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  disabled = false,
}) => {
  // Calculate total number of pages
  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / pageSize)
  );

  // Keep the current page within valid limits
  const safePage = Math.min(
    Math.max(currentPage, 1),
    totalPages
  );

  // Calculate displayed record range
  const startItem =
    totalItems === 0
      ? 0
      : (safePage - 1) * pageSize + 1;

  const endItem = Math.min(
    safePage * pageSize,
    totalItems
  );

  // Generate a maximum of five visible page numbers
  const maxVisiblePages = 5;

  const startPage = Math.max(
    1,
    Math.min(
      safePage - 2,
      totalPages - maxVisiblePages + 1
    )
  );

  const endPage = Math.min(
    totalPages,
    startPage + maxVisiblePages - 1
  );

  const visiblePages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index
  );

  // Common pagination button styles
  const buttonClass = `
    inline-flex h-9 min-w-9 items-center
    justify-center rounded-lg border
    border-border px-2 text-sm font-medium
    transition-colors
    focus-visible:outline-2
    focus-visible:outline-primary
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  // Navigate only to valid pages
  const handlePageChange = (page) => {
    if (
      disabled ||
      page < 1 ||
      page > totalPages ||
      page === safePage
    ) {
      return;
    }

    onPageChange(page);
  };

  return (
    <div
      className="flex flex-col gap-4 border-t
                 border-border px-5 py-4
                 xl:flex-row xl:items-center
                 xl:justify-between"
    >

      {/* Display current record range */}
      <p
        className="text-sm text-text-secondary"
        aria-live="polite"
      >
        Showing{" "}
        <span className="font-medium text-text-primary">
          {startItem}–{endItem}
        </span>{" "}
        of{" "}
        <span className="font-medium text-text-primary">
          {totalItems}
        </span>{" "}
        records
      </p>

      <div className="flex flex-wrap items-center gap-4">

        {/* Rows per page selector */}
        <label className="flex items-center gap-2">

          <span className="text-sm text-text-secondary">
            Rows per page:
          </span>

          <select
            value={pageSize}
            disabled={disabled}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value))
            }
            className="h-9 rounded-lg border
                       border-border bg-white px-2
                       text-sm text-text-primary
                       outline-none
                       focus:border-primary
                       disabled:opacity-50"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

        </label>

        {/* Pagination navigation */}
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center gap-1"
        >

          {/* First page */}
          <button
            type="button"
            title="First page"
            aria-label="First page"
            disabled={disabled || safePage === 1}
            onClick={() => handlePageChange(1)}
            className={`${buttonClass}
                        text-text-secondary hover:bg-slate-50`}
          >
            <ChevronsLeft size={17} aria-hidden="true" />
          </button>

          {/* Previous page */}
          <button
            type="button"
            title="Previous page"
            aria-label="Previous page"
            disabled={disabled || safePage === 1}
            onClick={() => handlePageChange(safePage - 1)}
            className={`${buttonClass}
                        text-text-secondary hover:bg-slate-50`}
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>

          {/* Page numbers */}
          {visiblePages.map((page) => (
            <button
              key={page}
              type="button"
              aria-label={`Page ${page}`}
              aria-current={
                page === safePage ? "page" : undefined
              }
              disabled={disabled}
              onClick={() => handlePageChange(page)}
              className={`${buttonClass} ${
                page === safePage
                  ? "border-primary bg-primary text-white"
                  : "bg-white text-text-primary hover:bg-slate-50"
              }`}
            >
              {page}
            </button>
          ))}

          {/* Next page */}
          <button
            type="button"
            title="Next page"
            aria-label="Next page"
            disabled={
              disabled || safePage === totalPages
            }
            onClick={() => handlePageChange(safePage + 1)}
            className={`${buttonClass}
                        text-text-secondary hover:bg-slate-50`}
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>

          {/* Last page */}
          <button
            type="button"
            title="Last page"
            aria-label="Last page"
            disabled={
              disabled || safePage === totalPages
            }
            onClick={() => handlePageChange(totalPages)}
            className={`${buttonClass}
                        text-text-secondary hover:bg-slate-50`}
          >
            <ChevronsRight size={17} aria-hidden="true" />
          </button>

        </nav>

      </div>

    </div>
  );
};

export default Pagination;