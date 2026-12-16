import api from "../../../lib/axios";

/**
 * Create a new exam with a question paper PDF.
 */
export const createExam = async (examData, file) => {
  const formData = new FormData();

  // Backend expects exam details as a JSON string
  formData.append("exam", JSON.stringify(examData));

  // PDF file is mandatory during creation
  formData.append("file", file);

  const response = await api.post("/exams", formData);

  return response.data;
};

/**
 * Get exams with pagination and optional filters.
 */
export const getAllExams = async ({
  page = 0,
  size = 10,
  status,
  collegeId,
  examDate,
} = {}) => {
  const params = { page, size };

  // Include filters only when selected
  if (status) params.status = status;
  if (collegeId) params.collegeId = collegeId;
  if (examDate) params.examDate = examDate;

  const response = await api.get("/exams", { params });

  return response.data;
};

/**
 * Get complete exam details, including assigned colleges.
 */
export const getExamById = async (id) => {
  const response = await api.get(`/exams/${id}`);

  return response.data;
};

/**
 * Update a scheduled exam.
 * Replacing the existing PDF is optional.
 */
export const updateExam = async (id, examData, file) => {
  const formData = new FormData();

  // Backend @RequestPart expects application/json
  const examBlob = new Blob(
    [JSON.stringify(examData)],
    { type: "application/json" }
  );

  formData.append("exam", examBlob, "exam.json");

  // Upload a new PDF only when selected
  if (file) {
    formData.append("file", file);
  }

  const response = await api.put(`/exams/${id}`, formData);

  return response.data;
};

/**
 * Cancel a scheduled exam.
 */
export const cancelExam = async (id) => {
  const response = await api.patch(`/exams/${id}/cancel`);

  return response.data;
};