import axiosInstance from "./axiosInstance";

export const attendanceApi = {
  getAll: () => axiosInstance.get("/attendance"),

  getByStudent: (studentId) => axiosInstance.get(`/attendance/student/${studentId}`),

  getBySubject: (subjectId) => axiosInstance.get(`/attendance/subject/${subjectId}`),

  getByDateRange: (params) => axiosInstance.get("/attendance/range", { params }),
  // params: { startDate?, endDate?, studentId?, subjectId? }

  getStats: () => axiosInstance.get("/attendance/stats"),
  // returns { overallRate, presentToday, absentToday, lateToday } (no success wrapper)

  getPercentage: (studentId, subjectId) =>
    axiosInstance.get(`/attendance/percentage/${studentId}/${subjectId}`),

  getById: (id) => axiosInstance.get(`/attendance/${id}`),

  mark: (payload) => axiosInstance.post("/attendance", payload),
  // payload: { date, status, studentId, subjectId } — upserts on backend

  update: (id, payload) => axiosInstance.put(`/attendance/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/attendance/${id}`),
};
