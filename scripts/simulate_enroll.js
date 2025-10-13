const fetch = require('node-fetch');

(async () => {
  try {
    const payload = {
      firstName: 'Manual',
      middleName: 'T',
      lastName: 'Enrollee',
      gender: 'Male',
      dateOfBirth: '2016-05-10',
      placeOfBirth: 'City',
      educationLevel: 'Elementary',
      gradeLevel: 'Grade 1',
      section: 'A',
      academicYear: '2025-2026',
      email: 'judenoelracasa@example.com',
      remarks: 'N/A'
    };

    const resp = await fetch('http://localhost:3000/admin/enrollment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    console.log('Status', resp.status);
    try {
      const body = await resp.json();
      console.log('Body:', body);
    } catch (e) {
      console.log('No JSON body');
    }
  } catch (err) {
    console.error('Request failed', err);
  }
})();