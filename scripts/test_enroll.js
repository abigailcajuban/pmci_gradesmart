const http = require('http');

const data = JSON.stringify({
  studentNumber: '2025-0002',
  firstName: 'Test',
  middleName: 'Q',
  lastName: 'User',
  suffix: '',
  chineseName: '',
  gender: 'Male',
  dateOfBirth: '2005-01-01',
  placeOfBirth: 'City',
  email: `testuser_${Date.now()}@example.com`,
  educationLevel: 'HighSchool',
  gradeLevel: '10',
  section: 'A',
  academicYear: '2025-2026',
  remarks: 'Test enrollment via script'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/admin/enrollment',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
    'Accept': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', res.headers);
    console.log('Body:', body);
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.write(data);
req.end();
