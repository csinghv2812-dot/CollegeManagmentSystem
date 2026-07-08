# College Management System - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## 1. Authentication Routes (`/api/auth`)

### Register User
- **POST** `/api/auth/register`
- **Auth**: Not required
- **Body**:
  ```json
  {
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "Student" // Admin, Faculty, Student
  }
  ```
- **Response**: User object and JWT token

### Login
- **POST** `/api/auth/login`
- **Auth**: Not required
- **Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: User object and JWT token

### Logout
- **POST** `/api/auth/logout`
- **Auth**: Required
- **Response**: Success message

### Get Current User
- **GET** `/api/auth/current-user`
- **Auth**: Required
- **Response**: Current user object

### Change Password
- **PUT** `/api/auth/change-password`
- **Auth**: Required
- **Body**:
  ```json
  {
    "oldPassword": "current_password",
    "newPassword": "new_password",
    "confirmPassword": "new_password"
  }
  ```
- **Response**: Success message

---

## 2. User Routes (`/api/users`)

### Get All Users
- **GET** `/api/users`
- **Auth**: Required (Admin only)
- **Response**: Array of users

### Get User by ID
- **GET** `/api/users/:id`
- **Auth**: Required
- **Response**: User object

### Create User
- **POST** `/api/users`
- **Auth**: Required (Admin only)
- **Body**:
  ```json
  {
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "role": "Faculty"
  }
  ```
- **Response**: Created user object

### Update User
- **PUT** `/api/users/:id`
- **Auth**: Required
- **Body**: Any of fullName, email, role, isActive
- **Response**: Updated user object

### Delete User
- **DELETE** `/api/users/:id`
- **Auth**: Required (Admin only)
- **Response**: Success message

### Get Users by Role
- **GET** `/api/users/role/:role`
- **Auth**: Required (Admin only)
- **Params**: role (Admin, Faculty, Student)
- **Response**: Array of users with specified role

### Toggle User Status
- **PATCH** `/api/users/:id/toggle-status`
- **Auth**: Required (Admin only)
- **Response**: Updated user with new status

---

## 3. Department Routes (`/api/departments`)

### Get All Departments
- **GET** `/api/departments`
- **Auth**: Required

### Get Department by ID
- **GET** `/api/departments/:id`
- **Auth**: Required

### Get Department by Code
- **GET** `/api/departments/code/:code`
- **Auth**: Required

### Create Department
- **POST** `/api/departments`
- **Auth**: Required (Admin only)
- **Body**:
  ```json
  {
    "departmentName": "Computer Science",
    "departmentCode": "CS",
    "hodName": "Dr. Smith",
    "description": "Department of Computer Science"
  }
  ```

### Update Department
- **PUT** `/api/departments/:id`
- **Auth**: Required (Admin only)
- **Body**: Any of the above fields

### Delete Department
- **DELETE** `/api/departments/:id`
- **Auth**: Required (Admin only)

---

## 4. Course Routes (`/api/courses`)

### Get All Courses
- **GET** `/api/courses`
- **Auth**: Required

### Get Course by ID
- **GET** `/api/courses/:id`
- **Auth**: Required

### Get Courses by Department
- **GET** `/api/courses/department/:departmentId`
- **Auth**: Required

### Create Course
- **POST** `/api/courses`
- **Auth**: Required (Admin only)
- **Body**:
  ```json
  {
    "courseName": "B.Tech Computer Science",
    "courseCode": "BCS",
    "duration": 4,
    "totalSemesters": 8,
    "departmentId": 1
  }
  ```

### Update Course
- **PUT** `/api/courses/:id`
- **Auth**: Required (Admin only)

### Delete Course
- **DELETE** `/api/courses/:id`
- **Auth**: Required (Admin only)

---

## 5. Student Routes (`/api/students`)

### Get All Students
- **GET** `/api/students`
- **Auth**: Required

### Get Student by ID
- **GET** `/api/students/:id`
- **Auth**: Required

### Get Students by Department
- **GET** `/api/students/department/:departmentId`
- **Auth**: Required

### Get Students by Course
- **GET** `/api/students/course/:courseId`
- **Auth**: Required

### Get Students by Semester
- **GET** `/api/students/semester/:semester`
- **Auth**: Required

### Create Student
- **POST** `/api/students`
- **Auth**: Required (Admin, Faculty)
- **Body**:
  ```json
  {
    "enrollmentNo": "ENR001",
    "rollNo": "ROLL001",
    "phone": "9876543210",
    "gender": "Male",
    "dateOfBirth": "2005-01-15",
    "address": "123 Main St",
    "semester": 1,
    "admissionYear": 2023,
    "userId": 1,
    "courseId": 1,
    "departmentId": 1
  }
  ```

### Update Student
- **PUT** `/api/students/:id`
- **Auth**: Required (Admin, Faculty)

### Delete Student
- **DELETE** `/api/students/:id`
- **Auth**: Required (Admin only)

---

## 6. Faculty Routes (`/api/faculty`)

### Get All Faculty
- **GET** `/api/faculty`
- **Auth**: Required

### Get Faculty by ID
- **GET** `/api/faculty/:id`
- **Auth**: Required

### Get Faculty by Department
- **GET** `/api/faculty/department/:departmentId`
- **Auth**: Required

### Get Faculty by Designation
- **GET** `/api/faculty/designation/:designation`
- **Auth**: Required

### Create Faculty
- **POST** `/api/faculty`
- **Auth**: Required (Admin only)
- **Body**:
  ```json
  {
    "employeeId": "EMP001",
    "designation": "Assistant Professor",
    "qualification": "M.Tech",
    "specialization": "AI/ML",
    "experience": 5,
    "phone": "9876543210",
    "gender": "Male",
    "dateOfJoining": "2019-06-15",
    "userId": 2,
    "departmentId": 1
  }
  ```

### Update Faculty
- **PUT** `/api/faculty/:id`
- **Auth**: Required (Admin only)

### Delete Faculty
- **DELETE** `/api/faculty/:id`
- **Auth**: Required (Admin only)

---

## 7. Subject Routes (`/api/subjects`)

### Get All Subjects
- **GET** `/api/subjects`
- **Auth**: Required

### Get Subject by ID
- **GET** `/api/subjects/:id`
- **Auth**: Required

### Get Subjects by Course
- **GET** `/api/subjects/course/:courseId`
- **Auth**: Required

### Get Subjects by Semester
- **GET** `/api/subjects/semester/:semester`
- **Auth**: Required

### Get Subjects by Faculty
- **GET** `/api/subjects/faculty/:facultyId`
- **Auth**: Required

### Create Subject
- **POST** `/api/subjects`
- **Auth**: Required (Admin only)
- **Body**:
  ```json
  {
    "subjectName": "Data Structures",
    "subjectCode": "CS101",
    "semester": 1,
    "credits": 4,
    "courseId": 1,
    "facultyId": 1
  }
  ```

### Update Subject
- **PUT** `/api/subjects/:id`
- **Auth**: Required (Admin only)

### Delete Subject
- **DELETE** `/api/subjects/:id`
- **Auth**: Required (Admin only)

---

## 8. Attendance Routes (`/api/attendance`)

### Get All Attendance
- **GET** `/api/attendance`
- **Auth**: Required (Admin, Faculty)

### Get Attendance by ID
- **GET** `/api/attendance/:id`
- **Auth**: Required

### Get Attendance by Student
- **GET** `/api/attendance/student/:studentId`
- **Auth**: Required

### Get Attendance by Subject
- **GET** `/api/attendance/subject/:subjectId`
- **Auth**: Required

### Get Attendance by Date Range
- **GET** `/api/attendance/range?startDate=2024-01-01&endDate=2024-12-31&studentId=1&subjectId=1`
- **Auth**: Required

### Get Attendance Percentage
- **GET** `/api/attendance/percentage/:studentId/:subjectId`
- **Auth**: Required

### Mark Attendance
- **POST** `/api/attendance`
- **Auth**: Required (Admin, Faculty)
- **Body**:
  ```json
  {
    "date": "2024-01-15",
    "status": "Present", // Present, Absent, Leave
    "studentId": 1,
    "subjectId": 1
  }
  ```

### Update Attendance
- **PUT** `/api/attendance/:id`
- **Auth**: Required (Admin, Faculty)

### Delete Attendance
- **DELETE** `/api/attendance/:id`
- **Auth**: Required (Admin only)

---

## 9. Marks Routes (`/api/marks`)

### Get All Marks
- **GET** `/api/marks`
- **Auth**: Required (Admin, Faculty)

### Get Marks by ID
- **GET** `/api/marks/:id`
- **Auth**: Required

### Get Marks by Student
- **GET** `/api/marks/student/:studentId`
- **Auth**: Required

### Get Marks by Subject
- **GET** `/api/marks/subject/:subjectId`
- **Auth**: Required

### Get Marks by Exam Type
- **GET** `/api/marks/exam/:examType`
- **Auth**: Required

### Get Student Performance
- **GET** `/api/marks/performance/:studentId`
- **Auth**: Required

### Create Marks
- **POST** `/api/marks`
- **Auth**: Required (Admin, Faculty)
- **Body**:
  ```json
  {
    "examType": "Mid Semester", // Mid Semester, End Semester, Practical, Assignment
    "totalMarks": 100,
    "obtainedMarks": 85,
    "grade": "A",
    "studentId": 1,
    "subjectId": 1
  }
  ```

### Update Marks
- **PUT** `/api/marks/:id`
- **Auth**: Required (Admin, Faculty)

### Delete Marks
- **DELETE** `/api/marks/:id`
- **Auth**: Required (Admin only)

---

## 10. Fees Routes (`/api/fees`)

### Get All Fees
- **GET** `/api/fees`
- **Auth**: Required (Admin, Faculty)

### Get Fee by ID
- **GET** `/api/fees/:id`
- **Auth**: Required

### Get Fees by Student
- **GET** `/api/fees/student/:studentId`
- **Auth**: Required

### Get Fees by Status
- **GET** `/api/fees/status/:status`
- **Auth**: Required

### Get Fee Statistics
- **GET** `/api/fees/statistics`
- **Auth**: Required (Admin only)

### Get Overdue Fees
- **GET** `/api/fees/overdue`
- **Auth**: Required (Admin only)

### Create Fee
- **POST** `/api/fees`
- **Auth**: Required (Admin only)
- **Body**:
  ```json
  {
    "amount": 50000,
    "paymentDate": "2024-01-15",
    "paymentMethod": "Cash", // Cash, UPI, Card, Net Banking
    "status": "Pending", // Paid, Pending
    "studentId": 1
  }
  ```

### Update Fee
- **PUT** `/api/fees/:id`
- **Auth**: Required (Admin only)

### Delete Fee
- **DELETE** `/api/fees/:id`
- **Auth**: Required (Admin only)

### Mark Fee as Paid
- **PATCH** `/api/fees/:id/mark-paid`
- **Auth**: Required
- **Body**:
  ```json
  {
    "paymentDate": "2024-01-15",
    "paymentMethod": "UPI"
  }
  ```

---

## Error Response Format
All errors follow this format:
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

## Status Codes
- **200**: OK
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **500**: Internal Server Error

---

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   - Copy `.env.example` to `.env`
   - Update database credentials and JWT secret

3. **Run Server**:
   ```bash
   npm start        # Production
   npm run dev      # Development with nodemon
   ```

4. **Health Check**:
   ```
   GET http://localhost:3000/api/health
   ```

---

## Testing with Postman

1. Register a new user (POST `/api/auth/register`)
2. Login to get token (POST `/api/auth/login`)
3. Copy token and add to Authorization header for other requests
4. Test endpoints accordingly

---

## Notes
- All date fields should be in YYYY-MM-DD format
- Timestamps (createdAt, updatedAt) are automatically managed
- Password is hashed using bcrypt
- Tokens expire after 24 hours
