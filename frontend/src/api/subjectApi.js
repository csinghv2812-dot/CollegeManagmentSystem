import axiosInstance from "./axiosInstance";

export const subjectApi = {
  getAll: () => axiosInstance.get("/subjects"),

  getByCourse: (courseId) => axiosInstance.get(`/subjects/course/${courseId}`),

  getBySemester: (semester) => axiosInstance.get(`/subjects/semester/${semester}`),

  getByFaculty: (facultyId) => axiosInstance.get(`/subjects/faculty/${facultyId}`),

  getById: (id) => axiosInstance.get(`/subjects/${id}`),

  create: (payload) => axiosInstance.post("/subjects", payload),
  // payload: { subjectName, subjectCode, semester, credits?, courseId, facultyId }

  update: (id, payload) => axiosInstance.put(`/subjects/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/subjects/${id}`),
};
