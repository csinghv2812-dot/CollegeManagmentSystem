import axiosInstance from "./axiosInstance";

export const facultyApi = {
  getAll: () => axiosInstance.get("/faculty"),

  getByDepartment: (departmentId) => axiosInstance.get(`/faculty/department/${departmentId}`),

  getByDesignation: (designation) => axiosInstance.get(`/faculty/designation/${designation}`),

  getSubjects: (facultyId) => axiosInstance.get(`/faculty/${facultyId}/subjects`),

  getById: (id) => axiosInstance.get(`/faculty/${id}`),

  create: (payload) => axiosInstance.post("/faculty", payload),
  // payload: { employeeId, designation, qualification, specialization?,
  //            experience, phone, gender, dateOfJoining, userId, departmentId }

  update: (id, payload) => axiosInstance.put(`/faculty/${id}`, payload),

  delete: (id) => axiosInstance.delete(`/faculty/${id}`),
};
