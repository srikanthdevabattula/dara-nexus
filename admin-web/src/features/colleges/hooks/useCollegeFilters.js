import { useEffect, useMemo, useState } from "react";

// Manage college search, filtering and pagination
const useCollegeFilters = (colleges = []) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter colleges by search and status
  const filteredColleges = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return colleges.filter((college) => {
      const matchesSearch = [
        college.collegeName,
        college.collegeCode,
        college.officialEmail,
      ].some((value) =>
        (value ?? "").toLowerCase().includes(searchTerm)
      );

      const matchesStatus =
        status === "all" ||
        (status === "active" && college.active === true) ||
        (status === "inactive" && college.active === false);

      return matchesSearch && matchesStatus;
    });
  }, [colleges, search, status]);

  // Calculate pagination values
  const totalItems = filteredColleges.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / pageSize)
  );

  // Prevent invalid page numbers
  const safePage = Math.min(
    Math.max(currentPage, 1),
    totalPages
  );

  // Synchronize current page when records are removed
  useEffect(() => {
    if (currentPage !== safePage) {
      setCurrentPage(safePage);
    }
  }, [currentPage, safePage]);

  // Get colleges for the current page
  const paginatedColleges = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;

    return filteredColleges.slice(
      startIndex,
      startIndex + pageSize
    );
  }, [filteredColleges, safePage, pageSize]);

  // Update search
  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // Update status filter
  const handleStatusChange = (value) => {
    setStatus(value);
    setCurrentPage(1);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearch("");
    setStatus("all");
    setCurrentPage(1);
  };

  // Change current page
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Change number of records per page
  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return {
    search,
    status,
    currentPage: safePage,
    pageSize,
    totalItems,
    totalPages,
    paginatedColleges,

    handleSearchChange,
    handleStatusChange,
    handleResetFilters,
    handlePageChange,
    handlePageSizeChange,
  };
};

export default useCollegeFilters;