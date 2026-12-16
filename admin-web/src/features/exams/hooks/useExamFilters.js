import { useState, useCallback, useMemo } from "react";

// Default filter values
const DEFAULT_FILTERS = {
  status: "",
  collegeId: "",
  examDate: "",
};

const DEFAULT_PAGE_SIZE = 10;

const useExamFilters = () => {
  // Manage selected filters
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Frontend pagination starts from page 1
  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // Update an individual filter
  const handleFilterChange = useCallback((name, value) => {
    // Ignore unsupported filter names
    if (!Object.hasOwn(DEFAULT_FILTERS, name)) return;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Return to the first page when filters change
    setCurrentPage(1);
  }, []);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }, []);

  // Change the current page
  const handlePageChange = useCallback((page) => {
    const nextPage = Number(page);

    if (!Number.isInteger(nextPage) || nextPage < 1) {
      return;
    }

    setCurrentPage(nextPage);
  }, []);

  // Change the number of records per page
  const handlePageSizeChange = useCallback((size) => {
    const nextSize = Number(size);

    // Backend supports page sizes from 1 to 100
    if (
      !Number.isInteger(nextSize) ||
      nextSize < 1 ||
      nextSize > 100
    ) {
      return;
    }

    setPageSize(nextSize);
    setCurrentPage(1);
  }, []);

  // Check whether any filters are active
  const hasActiveFilters = Boolean(
    filters.status ||
    filters.collegeId ||
    filters.examDate
  );

  // Prepare backend API query parameters
  const queryParams = useMemo(() => {
    const params = {
      // Spring Boot pagination starts from page 0
      page: currentPage - 1,
      size: pageSize,
    };

    if (filters.status) {
      params.status = filters.status;
    }

    if (filters.collegeId) {
      params.collegeId = filters.collegeId;
    }

    if (filters.examDate) {
      params.examDate = filters.examDate;
    }

    return params;
  }, [filters, currentPage, pageSize]);

  return {
    // Filter state
    filters,
    hasActiveFilters,

    // Pagination state
    currentPage,
    pageSize,

    // Backend query parameters
    queryParams,

    // Filter operations
    handleFilterChange,
    resetFilters,

    // Pagination operations
    handlePageChange,
    handlePageSizeChange,
  };
};

export default useExamFilters;