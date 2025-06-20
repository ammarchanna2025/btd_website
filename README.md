# 🧠 Brain Tumor Detection System

A comprehensive MERN stack application for AI-powered brain tumor detection with role-based authentication and medical report management.

## 🌟 Features

### 🔐 Authentication & Authorization
- **Three-tier role system**: User, Admin, Doctor/Radiologist
- **Secure JWT-based authentication**
- **Email verification system**
- **Doctor approval workflow**

### 👤 User Features
- **MRI Image Upload**: Drag & drop interface for medical images
- **AI Analysis**: Dummy ML model integration for tumor detection
- **Report Generation**: Automated medical report creation
- **Doctor Assignment**: Assign reports to qualified doctors
- **Dashboard**: Personal analytics and upload history

### 👨‍⚕️ Doctor Features
- **Case Management**: View assigned patient reports
- **Report Verification**: Approve or reject analysis results
- **Professional Dashboard**: Track verification statistics
- **Medical Notes**: Add professional observations

### 👨‍💼 Admin Features
- **User Management**: Monitor all users and doctors
- **Doctor Approval**: Approve/reject doctor registrations
- **System Analytics**: Comprehensive dashboard with statistics
- **Report Oversight**: Monitor all reports and their status

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **Nodemailer** for email services
- **bcryptjs** for password hashing

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Dropzone** for file uploads
- **Chart.js** for data visualization
- **React Toastify** for notifications

## 📁 Project Structure

```
mern-auth/
├── server/                 # Backend API
│   ├── config/            # Database and email configuration
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Authentication and role-based middleware
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   └── uploads/          # File upload directory
├── client/               # Frontend React app
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   └── assets/       # Static assets
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd mern-auth
```

2. **Install backend dependencies**
```bash
cd server
npm install
```

3. **Install frontend dependencies**
```bash
cd ../client
npm install
```

4. **Environment Setup**

Create `.env` file in the server directory:
```env
MONGODB_URI=mongodb://localhost:27017/brain-tumor-detection
JWT_SECRET=your-super-secret-jwt-key
SENDER_EMAIL=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=development
```

Update `client/.env`:
```env
VITE_BACKEND_URL=http://localhost:4001
```

5. **Start the application**

Backend (Terminal 1):
```bash
cd server
npm start
```

Frontend (Terminal 2):
```bash
cd client
npm run dev
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User/Doctor/Admin registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/is-authenticated` - Check auth status

### File Upload
- `POST /api/upload/mri` - Upload MRI images
- `GET /api/upload/user` - Get user uploads
- `DELETE /api/upload/:uploadId` - Delete upload

### Analysis
- `POST /api/analysis/analyze/:uploadId` - Start MRI analysis
- `GET /api/analysis/results/:uploadId` - Get analysis results
- `GET /api/analysis/all` - Get all analyses (admin)

### Reports
- `POST /api/report/generate/:analysisId` - Generate report
- `GET /api/report/:reportId` - Get report details
- `PUT /api/report/assign/:reportId` - Assign to doctor
- `PUT /api/report/verify/:reportId` - Verify report

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/users` - All users
- `PUT /api/admin/doctor/:doctorId/status` - Approve/reject doctor

### Doctor
- `GET /api/doctor/dashboard` - Doctor dashboard
- `GET /api/doctor/reports` - Assigned reports
- `GET /api/doctor/available` - Available doctors list

## 🎯 User Roles & Permissions

### User (Patient)
- Upload MRI images
- View analysis results
- Generate and manage reports
- Assign reports to doctors

### Doctor/Radiologist
- View assigned reports
- Verify or reject reports
- Add professional notes
- Access patient case details

### Admin
- Manage all users
- Approve doctor registrations
- Monitor system activity
- Access comprehensive analytics

## 🔧 Key Features Implementation

### Dummy AI Analysis
The system includes a sophisticated dummy AI model that simulates real brain tumor detection:
- **Tumor Detection**: 70% probability of detecting tumors
- **Classification**: Multiple tumor types (Glioblastoma, Meningioma, etc.)
- **Grading**: WHO grading system (Grade I-IV)
- **Metrics**: Voxel count, volume, location coordinates
- **Confidence Scoring**: Realistic confidence percentages

### Medical Report Generation
Automated report generation includes:
- **Patient Information**: Demographics and scan details
- **Clinical Findings**: Detailed analysis results
- **Professional Impression**: AI-generated medical summary
- **Recommendations**: Treatment and follow-up suggestions

### Role-Based Security
- **JWT Authentication**: Secure token-based auth
- **Route Protection**: Role-specific access control
- **Doctor Approval**: Admin-controlled doctor verification
- **Data Isolation**: Users only see their own data

## 🎨 UI/UX Features

### Modern Design
- **Responsive Layout**: Mobile-first design
- **Medical Theme**: Professional healthcare aesthetics
- **Intuitive Navigation**: Role-based menu systems
- **Interactive Components**: Drag & drop, modals, charts

### Data Visualization
- **Dashboard Charts**: Upload trends and analysis statistics
- **Progress Indicators**: Real-time analysis progress
- **Status Badges**: Visual status indicators
- **Priority Coding**: Color-coded priority levels

## 🔮 Future Enhancements

### Planned Features
- **Real AI Integration**: Connect to actual ML models
- **DICOM Support**: Full medical imaging standard support
- **PDF Reports**: Downloadable medical reports
- **Notification System**: Real-time updates
- **Audit Logging**: Comprehensive activity tracking
- **Multi-language Support**: Internationalization

### Technical Improvements
- **Caching**: Redis for improved performance
- **File Storage**: AWS S3 integration
- **Real-time Updates**: WebSocket implementation
- **Advanced Analytics**: Machine learning insights
- **Mobile App**: React Native companion app

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Medical professionals for domain expertise
- Open source community for amazing tools
- Healthcare institutions for inspiration

---

**⚠️ Disclaimer**: This is a demonstration application with dummy AI analysis. Not intended for actual medical diagnosis. Always consult qualified medical professionals for health concerns.
