import axiosInstance from "./axiosInstance";

export const dashboardApi = {
  getAdminStats: () => axiosInstance.get("/dashboard/admin"),
  // returns { totalStudents, totalFaculty, totalDepartments, totalCourses,
  //           totalSubjects, attendanceRate, pendingFees, totalRevenue }

  getFacultyStats: () => axiosInstance.get("/dashboard/faculty"),
  // returns { subjectCount, studentCount, classesToday, attendanceRate }

  getStudentStats: () => axiosInstance.get("/dashboard/student"),
  // returns { attendanceRate, avgScore, cgpa, pendingFees }
};
