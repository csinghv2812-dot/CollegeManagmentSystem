import axiosInstance from "./axiosInstance";

export const marksApi = {
  getAll: () => axiosInstance.get("/marks"),

  getByStudent: (studentId) => axiosInstance.get(`/marks/student/${studentId}`),

  getBySubject: (subjectId) => axiosInstance.get(`/marks/subject/${subjectId}`),

  getByExamType: (examType) => axiosInstance.get(`/marks/exam/${examType}`),

  getPerformance: (studentId) => axiosInstance.get(`/marks/performance/${studentId}`),

  getById: (id) => axiosInstance.get(`/marks/${id}`),

  create: (payload) => axiosInstance.post("/marks", payload),
  // payload: { examType, totalMarks, obtainedMarks, grade?, studentId, subjectId }

  update: (id, payload) => axiosInstance.put(`/marks/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/marks/${id}`),
};
