import axiosInstance from "./axiosInstance";

export const feesApi = {
  getAll: () => axiosInstance.get("/fees"),

  getByStudent: (studentId) => axiosInstance.get(`/fees/student/${studentId}`),

  getByStatus: (status) => axiosInstance.get(`/fees/status/${status}`),

  getStatistics: () => axiosInstance.get("/fees/statistics"),
  // returns { totalFees, paidFees, pendingFees, totalRecords, paidRecords,
  //           pendingRecords, paymentPercentage }

  getOverdue: () => axiosInstance.get("/fees/overdue"),

  getById: (id) => axiosInstance.get(`/fees/${id}`),

  create: (payload) => axiosInstance.post("/fees", payload),
  // payload: { amount, paymentDate?, paymentMethod?, status?, studentId }

  update: (id, payload) => axiosInstance.put(`/fees/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/fees/${id}`),

  markAsPaid: (id, payload = {}) => axiosInstance.patch(`/fees/${id}/mark-paid`, payload),
  // payload: { paymentDate?, paymentMethod? }
};
