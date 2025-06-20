// Simple test script to verify our Brain Tumor Detection API
const baseURL = 'http://localhost:4001';

console.log('🧠 Brain Tumor Detection API Test');
console.log('==================================');

// Test 1: Check if API is running
fetch(`${baseURL}/`)
  .then(response => response.text())
  .then(data => {
    console.log('✅ API Status:', data);
  })
  .catch(error => {
    console.log('❌ API Error:', error.message);
  });

// Test 2: Test user registration
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
  role: 'user'
};

console.log('\n📝 Testing User Registration...');
fetch(`${baseURL}/api/auth/register`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(testUser)
})
.then(response => response.json())
.then(data => {
  console.log('User Registration Response:', data);
})
.catch(error => {
  console.log('❌ Registration Error:', error.message);
});

// Test 3: Test doctor registration
const testDoctor = {
  name: 'Dr. Test Doctor',
  email: 'doctor@example.com',
  password: 'password123',
  role: 'doctor',
  specialization: 'Radiology',
  licenseNumber: 'MD123456'
};

console.log('\n👨‍⚕️ Testing Doctor Registration...');
fetch(`${baseURL}/api/auth/register`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(testDoctor)
})
.then(response => response.json())
.then(data => {
  console.log('Doctor Registration Response:', data);
})
.catch(error => {
  console.log('❌ Doctor Registration Error:', error.message);
});

console.log('\n🔗 Frontend should be available at: http://localhost:5173');
console.log('🔗 Backend API is running at: http://localhost:4001');
console.log('\n📋 Available Endpoints:');
console.log('- POST /api/auth/register - User/Doctor/Admin registration');
console.log('- POST /api/auth/login - User login');
console.log('- POST /api/upload/mri - Upload MRI images (requires auth)');
console.log('- POST /api/analysis/analyze/:uploadId - Analyze MRI (requires auth)');
console.log('- POST /api/report/generate/:analysisId - Generate report (requires auth)');
console.log('- GET /api/admin/dashboard - Admin dashboard (requires admin auth)');
console.log('- GET /api/doctor/dashboard - Doctor dashboard (requires doctor auth)');
