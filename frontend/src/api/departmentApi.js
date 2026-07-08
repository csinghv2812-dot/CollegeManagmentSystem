import axiosInstance from "./axiosInstance";

export const departmentApi = {
  getAll: () => axiosInstance.get("/departments"),

  getByCode: (code) => axiosInstance.get(`/departments/code/${code}`),

  getById: (id) => axiosInstance.get(`/departments/${id}`),

  create: (payload) => axiosInstance.post("/departments", payload),
  // payload: { departmentName, departmentCode, hodName, description? }

  update: (id, payload) => axiosInstance.put(`/departments/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/departments/${id}`),
};
