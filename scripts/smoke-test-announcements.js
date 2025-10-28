const fetch = require('node-fetch');
const base = 'http://localhost:3000';

async function registerAdmin() {
  console.log('Registering admin...');
  const resp = await fetch(base + '/api/public/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'smoke_admin', email: 'smoke_admin@example.test', password: 'password123', role: 'admin' })
  });
  const data = await resp.json().catch(() => ({}));
  console.log('register response', resp.status, data);
  return resp.ok;
}

async function loginAdmin() {
  console.log('Logging in admin...');
  const resp = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'smoke_admin@example.test', password: 'password123' })
  });
  const data = await resp.json().catch(() => ({}));
  console.log('login response', resp.status, data);
  return data.token;
}

async function createAnnouncement(token) {
  console.log('Creating announcement...');
  const resp = await fetch(base + '/api/announcements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: 'Smoke Test', content: 'This is a smoke test', category: 'test', target: 'all' })
  });
  const data = await resp.json().catch(() => ({}));
  console.log('create response', resp.status, data);
  return data.id;
}

async function fetchAnnouncements(token) {
  console.log('Fetching announcements...');
  const resp = await fetch(base + '/api/announcements', { headers: { Authorization: `Bearer ${token}` } });
  const data = await resp.json().catch(() => ({}));
  console.log('fetch response', resp.status, data);
  return data;
}

async function deleteAnnouncement(id, token) {
  console.log('Deleting announcement...', id);
  const resp = await fetch(base + `/api/announcements/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  console.log('delete status', resp.status);
  return resp.ok;
}

(async () => {
  try {
    await registerAdmin();
    const token = await loginAdmin();
    if (!token) return console.error('Login failed, aborting');
    const id = await createAnnouncement(token);
    const list = await fetchAnnouncements(token);
    console.log('Announcements count after create:', (list && list.length) || 0);
    if (id) {
      await deleteAnnouncement(id, token);
      const list2 = await fetchAnnouncements(token);
      console.log('Announcements count after delete:', (list2 && list2.length) || 0);
    }
  } catch (err) {
    console.error('Smoke test error', err);
  }
})();
