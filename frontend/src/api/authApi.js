import axiosInstance from "./axiosInstance";

export const authApi = {
  register: (payload) => axiosInstance.post("/auth/register", payload),
  // payload: { fullName, email, password, role }

  login: (payload) => axiosInstance.post("/auth/login", payload),
  // payload: { email, password }

  logout: () => axiosInstance.post("/auth/logout"),

  getCurrentUser: () => axiosInstance.get("/auth/profile"),

  updateProfile: (payload) => axiosInstance.put("/auth/profile", payload),
  // payload: { fullName, email }

  changePassword: (payload) => axiosInstance.put("/auth/password", payload),
  // payload: { oldPassword, newPassword, confirmPassword }
};
