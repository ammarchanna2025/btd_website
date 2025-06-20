# 🔑 Brain Tumor Detection System - Login Credentials

## 📋 **DEFAULT ACCOUNTS FOR TESTING**

### 👨‍💼 **ADMIN ACCOUNT**
```
Email: admin@btd.com
Password: admin123
Role: Administrator
Dashboard: http://localhost:5173/admin
```

**Admin Capabilities:**
- View all users and their activity
- Approve/reject doctor registrations
- Monitor system analytics
- Oversee all reports and their status

### 👨‍⚕️ **DOCTOR ACCOUNT 1**
```
Email: doctor@btd.com
Password: doctor123
Role: Doctor/Radiologist
Specialization: Radiology
License: MD-RAD-2024-001
Dashboard: http://localhost:5173/doctor
```

### 👨‍⚕️ **DOCTOR ACCOUNT 2**
```
Email: doctor2@btd.com
Password: doctor123
Role: Doctor/Radiologist
Specialization: Neurology
License: MD-NEU-2024-002
Dashboard: http://localhost:5173/doctor
```

**Doctor Capabilities:**
- View assigned patient reports
- Verify or reject analysis results
- Add professional medical notes
- Track verification statistics

### 👤 **SAMPLE USER ACCOUNT**
```
Email: user@btd.com
Password: user123
Role: Patient/User
Dashboard: http://localhost:5173/dashboard
```

**User Capabilities:**
- Upload MRI images
- Start AI analysis
- Generate medical reports
- Assign reports to doctors

## 🚀 **HOW TO CREATE THESE ACCOUNTS**

### Option 1: Manual Registration
1. Go to `http://localhost:5173/login`
2. Click "Sign up"
3. Fill in the details above
4. Select the appropriate role
5. For doctors, add specialization and license number

### Option 2: Use Registration Form
1. **Create Admin First:**
   - Name: System Administrator
   - Email: admin@btd.com
   - Password: admin123
   - Role: Administrator

2. **Create Doctors:**
   - Use the doctor credentials above
   - **Important:** Doctor accounts need admin approval

3. **Approve Doctors:**
   - Login as admin
   - Go to Admin Dashboard → Users & Doctors
   - Approve pending doctor accounts

## 📝 **TESTING WORKFLOW**

### 1. **Admin Testing**
```
1. Login as admin@btd.com
2. Navigate to /admin
3. Approve pending doctor accounts
4. Monitor system statistics
5. View all users and reports
```

### 2. **Doctor Testing**
```
1. Ensure doctor is approved by admin
2. Login as doctor@btd.com
3. Navigate to /doctor
4. View assigned reports (initially empty)
5. Wait for user to assign reports
```

### 3. **User Testing**
```
1. Login as user@btd.com (or register new user)
2. Navigate to /dashboard
3. Upload MRI image
4. Start analysis
5. Generate report
6. Assign report to doctor
```

### 4. **Complete Workflow Test**
```
1. User uploads MRI → analyzes → generates report
2. User assigns report to doctor
3. Doctor reviews and verifies report
4. Admin monitors the entire process
```

## 🔐 **SECURITY NOTES**

- **Default passwords** are for testing only
- **Change passwords** in production
- **Doctor approval** is required by admin
- **Email verification** can be enabled
- **JWT tokens** expire in 7 days

## 🎯 **QUICK ACCESS LINKS**

- **Main App:** http://localhost:5173
- **Login Page:** http://localhost:5173/login
- **Admin Dashboard:** http://localhost:5173/admin
- **Doctor Dashboard:** http://localhost:5173/doctor
- **User Dashboard:** http://localhost:5173/dashboard
- **Backend API:** http://localhost:4001

## 🆘 **TROUBLESHOOTING**

### Doctor Can't Login?
- Check if admin has approved the doctor account
- Verify email and password are correct
- Ensure account is verified

### Admin Features Not Working?
- Confirm you're logged in with admin role
- Check browser console for errors
- Verify backend is running on port 4001

### Can't Access Dashboards?
- Ensure you're logged in with correct role
- Check if you're being redirected to login
- Verify JWT token is valid

---

**🎉 Ready to test! Start with creating the admin account, then doctors, then test the complete workflow!**
