# College Management System - Backend

A complete REST API backend for a college management system built with Node.js, Express, and MySQL.

## Features

✅ **Authentication & Authorization**
- User registration and login with JWT tokens
- Role-based access control (Admin, Faculty, Student)
- Password encryption with bcryptjs

✅ **User Management**
- Create, read, update, delete users
- Filter users by role
- Toggle user active status

✅ **Department Management**
- Manage departments within college
- View department details
- Filter departments by code

✅ **Course Management**
- Create and manage courses
- Link courses to departments
- View courses by department

✅ **Student Management**
- Complete student information management
- Link students to courses and departments
- Filter students by department, course, or semester

✅ **Faculty Management**
- Manage faculty members
- Link faculty to departments
- Filter faculty by designation or department

✅ **Subject Management**
- Create subjects and link to courses
- Assign faculty to subjects
- View subjects by course, semester, or faculty

✅ **Attendance Tracking**
- Mark student attendance
- Calculate attendance percentage
- Filter attendance records by date range

✅ **Marks Management**
- Record student marks for different exam types
- Calculate student performance summary
- Filter marks by subject or exam type

✅ **Fee Management**
- Track student fees
- Mark payments and payment methods
- Generate fee statistics
- Identify overdue fees

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **CORS**: Enabled for cross-origin requests

## Project Structure

```
Backend/
├── Config/
│   └── db.js                 # Database configuration
├── Controller/               # Business logic for each entity
│   ├── AuthController.js
│   ├── UserController.js
│   ├── DepartmentController.js
│   ├── CourseController.js
│   ├── StudentController.js
│   ├── FacultyController.js
│   ├── SubjectController.js
│   ├── AttendanceController.js
│   ├── MarksController.js
│   └── FeesController.js
├── Models/                   # Database models
│   ├── UserModel.js
│   ├── DepartmentModel.js
│   ├── CourseModel.js
│   ├── StudentModel.js
│   ├── FacultyModel.js
│   ├── SubjectModel.js
│   ├── AttendanceModel.js
│   ├── MarksModel.js
│   ├── FeeModel.js
│   └── index.js             # Model relationships
├── Middleware/              # Authentication & Authorization
│   ├── AuthMiddleware.js
│   └── RoleMiddleware.js
├── Routes/                  # API endpoints
│   ├── AuthRoutes.js
│   ├── UserRoutes.js
│   ├── DepartmentRoutes.js
│   ├── CourseRoutes.js
│   ├── StudentsRoutes.js
│   ├── FacultyRoutes.js
│   ├── SubjectRoutes.js
│   ├── AttendanceRoutes.js
│   ├── MarksRoutes.js
│   └── FeesRoutes.js
├── server.js                # Server entry point
├── package.json             # Dependencies
├── .env.example             # Environment variables template
└── API_DOCUMENTATION.md     # Complete API documentation
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Setup Steps

1. **Clone or navigate to the project directory**:
   ```bash
   cd Backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create `.env` file** from `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:
   ```env
   DB_NAME=college_management_system
   DB_USER=root
   DB_PASSWORD=your_password
   DB_PORT=3306
   DB_HOST=localhost
   NODE_ENV=development
   PORT=3000
   JWT_SECRET=your_super_secret_jwt_key
   ```

5. **Create MySQL database**:
   ```sql
   CREATE DATABASE college_management_system;
   ```

6. **Start the server**:
   ```bash
   npm start              # Production mode
   npm run dev            # Development mode with nodemon
   ```

7. **Verify server is running**:
   ```
   GET http://localhost:3000/api/health
   ```

## API Endpoints

All endpoints are documented in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

### Quick Examples

**Register User**:
```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Student"
}
```

**Login**:
```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Get All Students** (with token):
```bash
GET http://localhost:3000/api/students
Authorization: Bearer <token>
```

## Authentication

### Obtaining Token

1. Register or login with credentials
2. Receive JWT token in response
3. Include token in all subsequent requests:
   ```
   Authorization: Bearer <your_token>
   ```

### Token Expiration
- Tokens expire after 24 hours
- Refresh by logging in again

## Role-Based Access Control

### Admin
- Full access to all resources
- Can create, update, delete any entity
- Can view statistics and reports

### Faculty
- Can manage students in their courses
- Can mark attendance and enter marks
- Can view their assigned subjects
- Read-only access to most resources

### Student
- View personal information
- View attendance and marks
- Pay fees

## Database Models & Relationships

### Users
- Base entity for all system users
- Roles: Admin, Faculty, Student

### Departments
- College departments
- Each has multiple courses and faculty
- Has one HOD (Head of Department)

### Courses
- Degree programs offered by departments
- Can have multiple semesters
- Contains multiple subjects

### Students
- Linked to User, Department, and Course
- Tracks enrollment, semester, admission year

### Faculty
- Linked to User and Department
- Can teach multiple subjects

### Subjects
- Linked to Course and Faculty
- Contains semester information

### Attendance
- Tracks student attendance per subject
- Records date and status (Present/Absent/Leave)

### Marks
- Records student marks for different exam types
- Includes total and obtained marks
- Optional grade field

### Fees
- Tracks student fee payments
- Records payment method and date
- Tracks payment status (Paid/Pending)

## Error Handling

All errors return a consistent response format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

## Common HTTP Status Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request (validation error)
- **401**: Unauthorized (missing/invalid token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **500**: Internal Server Error

## Validation

All endpoints include comprehensive validation:
- Required fields checking
- Data type validation
- Unique constraint validation (email, codes)
- Relationship validation (foreign keys)

## Security Features

✅ Password encryption with bcryptjs
✅ JWT token-based authentication
✅ Role-based authorization
✅ CORS enabled
✅ Input validation on all endpoints
✅ Protected database credentials

## Development

### Debug Mode
Set `NODE_ENV=development` to see detailed error messages and database logs.

### Testing Endpoints
Use Postman or any REST client to test endpoints. Import endpoints from API_DOCUMENTATION.md.

### Database
Sequelize will automatically sync all models with the database on server start.
Set `alter: true` in server.js to auto-migrate schema changes.

## Troubleshooting

### Database Connection Error
- Verify MySQL is running
- Check credentials in `.env` file
- Ensure database exists

### Port Already in Use
- Change PORT in `.env` file
- Or kill the process using port 3000

### JWT Token Expired
- Login again to get a new token
- Token expires after 24 hours

### Permission Denied Error
- Check user role and authorization level required
- Ensure you're using correct token for the user

## Performance Optimization

- Database queries include necessary includes to prevent N+1 problems
- Pagination ready (can be added to list endpoints)
- Indexing on frequently queried columns

## Future Enhancements

- [ ] Add pagination to list endpoints
- [ ] Add search filters
- [ ] Add file upload for student documents
- [ ] Add email notifications
- [ ] Add transaction history for fees
- [ ] Add result/transcript generation
- [ ] Add time-table management
- [ ] Add leave management system

## License

ISC

## Support

For issues or questions, please refer to API_DOCUMENTATION.md or contact the development team.

## Version

Current Version: 1.0.0

---

**Last Updated**: 2024
**Status**: ✅ Production Ready
