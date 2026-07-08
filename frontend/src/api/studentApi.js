import axiosInstance from "./axiosInstance";

export const studentApi = {
  getAll: () => axiosInstance.get("/students"),

  getByDepartment: (departmentId) => axiosInstance.get(`/students/department/${departmentId}`),

  getByCourse: (courseId) => axiosInstance.get(`/students/course/${courseId}`),

  getBySemester: (semester) => axiosInstance.get(`/students/semester/${semester}`),

  getAttendance: (studentId) => axiosInstance.get(`/students/${studentId}/attendance`),

  getMarks: (studentId) => axiosInstance.get(`/students/${studentId}/marks`),

  getFees: (studentId) => axiosInstance.get(`/students/${studentId}/fees`),

  getById: (id) => axiosInstance.get(`/students/${id}`),

  create: (payload) => axiosInstance.post("/students", payload),
  // payload: { enrollmentNo, rollNo, phone, gender, dateOfBirth, address,
  //            semester, admissionYear, userId, courseId, departmentId }

  update: (id, payload) => axiosInstance.put(`/students/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/students/${id}`),
};
