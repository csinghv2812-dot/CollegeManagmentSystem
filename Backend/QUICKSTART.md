# Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Create Environment File
```bash
cp .env.example .env
```

### Step 3: Update `.env` with Your Database Credentials
```env
DB_NAME=college_management_system
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_PORT=3306
DB_HOST=localhost
PORT=3000
JWT_SECRET=your_secret_key_here
```

### Step 4: Create MySQL Database
Open MySQL client and run:
```sql
CREATE DATABASE college_management_system;
```

### Step 5: Start the Server
```bash
npm start
```

✅ Server should now be running on `http://localhost:3000`

---

## 🧪 Test the API

### 1. Check Server Health
```bash
curl http://localhost:3000/api/health
```

### 2. Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "Admin"
  }'
```

### 3. Login to Get Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Copy the token from the response**

### 4. Use Token in Requests
```bash
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer <paste_your_token_here>"
```

---

## 📁 Project Structure Overview

```
Backend/
├── Config/          → Database connection setup
├── Controller/      → Business logic (10 controllers)
├── Models/          → Database models (10 models)
├── Routes/          → API endpoints (10 routes)
├── Middleware/      → Auth & authorization
├── server.js        → Main server file
└── package.json     → Dependencies
```

---

## 🔑 Key Features

| Entity | Endpoints | Features |
|--------|-----------|----------|
| **Auth** | 5 | Register, Login, Logout, Change Password |
| **Users** | 7 | CRUD, Role-based access, Toggle status |
| **Departments** | 6 | Manage departments and HOD information |
| **Courses** | 6 | Link to departments, view by department |
| **Students** | 7 | Complete management, filter by multiple criteria |
| **Faculty** | 7 | Manage faculty, link to departments |
| **Subjects** | 8 | Link to courses/faculty, manage curriculum |
| **Attendance** | 8 | Mark attendance, calculate percentage |
| **Marks** | 7 | Record marks, calculate performance |
| **Fees** | 10 | Track payments, statistics, overdue fees |

---

## 🔐 Authentication

All protected routes require:
```
Authorization: Bearer <token>
```

Tokens are valid for **24 hours**

---

## 👤 Default Test Credentials

**Role-based Access**:
- **Admin**: Full access to all features
- **Faculty**: Can manage students, attendance, marks
- **Student**: View personal data, attendance, marks, pay fees

---

## 📖 Full Documentation

For complete API documentation, see: **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)**

For project details, see: **[README.md](./README.md)**

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot find module 'bcryptjs'"
**Solution**: 
```bash
npm install bcryptjs jsonwebtoken
```

### Issue: "Database connection failed"
**Solution**:
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists

### Issue: "Port 3000 already in use"
**Solution**:
- Change PORT in `.env` file
- Or stop the process using port 3000

### Issue: "Token invalid/expired"
**Solution**:
- Login again to get a fresh token
- Include "Bearer " before the token

---

## 🚀 Development Mode

Run with auto-reload on file changes:
```bash
npm run dev
```

---

## 📊 Database Tables Created

Tables automatically created by Sequelize:
- users
- departments
- courses
- students
- faculty
- subjects
- attendance
- marks
- fees

All with timestamps (createdAt, updatedAt)

---

## 🎯 Next Steps

1. ✅ Set up environment
2. ✅ Start the server
3. ✅ Test authentication
4. ✅ Create departments
5. ✅ Create courses
6. ✅ Create faculty
7. ✅ Register students
8. ✅ Create subjects
9. ✅ Mark attendance
10. ✅ Record marks and fees

---

## 📞 API Base URL

```
http://localhost:3000/api
```

All endpoints start with this base URL.

---

## ✨ Ready to Go!

Your College Management System backend is now ready to use. 

Start building! 🚀
