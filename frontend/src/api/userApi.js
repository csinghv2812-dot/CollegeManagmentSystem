import axiosInstance from "./axiosInstance";

export const userApi = {
  getAll: () => axiosInstance.get("/users"),

  getByRole: (role) => axiosInstance.get(`/users/role/${role}`),

  getById: (id) => axiosInstance.get(`/users/${id}`),

  create: (payload) => axiosInstance.post("/users", payload),
  // payload: { fullName, email, password, role }

  update: (id, payload) => axiosInstance.put(`/users/${id}`, payload),
  // payload: { fullName, email, role, isActive }

  delete: (id) => axiosInstance.delete(`/users/${id}`),

  resetPassword: (id) => axiosInstance.post(`/users/${id}/reset-password`),
  // resets password to the fixed value "password123" (backend behavior)

  toggleStatus: (id) => axiosInstance.patch(`/users/${id}/toggle-status`),
};
