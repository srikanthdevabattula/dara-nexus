import api from "../../../lib/axios";

// Centralized College Management endpoint
const COLLEGE_ENDPOINT = "/colleges";

// ==========================================
// 1. REGISTER COLLEGE
// ==========================================

export const createCollege = async (collegeData) => {
  const response = await api.post(
    COLLEGE_ENDPOINT,
    collegeData
  );

  return response.data;
};

// ==========================================
// 2. GET ALL COLLEGES
// ==========================================

export const getAllColleges = async () => {
  const response = await api.get(COLLEGE_ENDPOINT);

  return response.data;
};

// ==========================================
// 3. GET COLLEGE BY ID
// ==========================================

export const getCollegeById = async (id) => {
  const response = await api.get(
    `${COLLEGE_ENDPOINT}/${id}`
  );

  return response.data;
};

// ==========================================
// 4. UPDATE COLLEGE
// ==========================================

export const updateCollege = async (id, collegeData) => {
  const response = await api.put(
    `${COLLEGE_ENDPOINT}/${id}`,
    collegeData
  );

  return response.data;
};

// ==========================================
// 5. DELETE COLLEGE
// ==========================================

export const deleteCollege = async (id) => {
  const response = await api.delete(
    `${COLLEGE_ENDPOINT}/${id}`
  );

  // Backend returns a plain text success message
  return response.data;
};