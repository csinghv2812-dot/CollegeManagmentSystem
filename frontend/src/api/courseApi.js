import axiosInstance from "./axiosInstance";

export const courseApi = {
  getAll: () => axiosInstance.get("/courses"),

  getByDepartment: (departmentId) => axiosInstance.get(`/courses/department/${departmentId}`),

  getSubjectsByCourse: (courseId) => axiosInstance.get(`/courses/${courseId}/subjects`),

  getById: (id) => axiosInstance.get(`/courses/${id}`),

  create: (payload) => axiosInstance.post("/courses", payload),
  // payload: { courseName, courseCode, duration, totalSemesters, departmentId }

  update: (id, payload) => axiosInstance.put(`/courses/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/courses/${id}`),
};
