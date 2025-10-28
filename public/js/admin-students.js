// admin-students.js
// Admin Student Management page client logic

// Small helpers
async function fetchJson(url, opts = {}) {
	const res = await fetch(url, { credentials: 'include', ...opts });
	const text = await res.text();
	try {
		const json = text ? JSON.parse(text) : null;
		if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${JSON.stringify(json)}`);
		return json;
	} catch (err) {
		if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${text}`);
		throw err;
	}
}

// Grade and section data (kept small, mirrors server validation)
const gradeLevels = {
	'Preschool': ['Nursery', 'Kindergarten', 'Preparatory'],
	'Elementary': ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'],
	'Junior High School': ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
	'Senior High School': ['Grade 11', 'Grade 12']
};

const sections = ['A','B','C','D','E'];

function renderStats(stats) {
	const totalEl = document.getElementById('totalStudents');
	const activeEl = document.getElementById('activeStudents');
	const newEl = document.getElementById('newEnrollees');

	const total = stats.total ?? stats.totalStudents ?? 0;
	const active = stats.active ?? 0;
	const newEnrollees = stats.newEnrollees ?? 0;

	if (totalEl) totalEl.textContent = total;
	if (activeEl) activeEl.textContent = active;
	if (newEl) newEl.textContent = newEnrollees;
}

function renderTable(rows) {
	const tbody = document.getElementById('studentsTableBody');
	if (!tbody) return;
	if (!Array.isArray(rows)) rows = [];
	tbody.innerHTML = '';

	if (rows.length === 0) {
		tbody.innerHTML = '<tr><td colspan="6">No students found</td></tr>';
		return;
	}

	rows.forEach(s => {
		const tr = document.createElement('tr');
		const fullname = [s.last_name || s.lastName, s.first_name || s.firstName, s.middle_name || s.middleName].filter(Boolean).join(', ');
		tr.innerHTML = `
			<td>${s.student_number ?? s.studentNumber ?? ''}</td>
			<td>${fullname}</td>
			<td>${s.grade_level ?? s.gradeLevel ?? ''}</td>
			<td>${s.section ?? ''}</td>
			<td>${s.enrollment_status ?? s.enrollmentStatus ?? ''}</td>
			<td>
				<button class="btn-view" data-id="${s.id}" title="View">
					<i class="fas fa-eye"></i><span class="btn-label">View</span>
				</button>
				<button class="btn-edit" data-id="${s.id}" title="Edit">
					<i class="fas fa-edit"></i><span class="btn-label">Edit</span>
				</button>
			</td>
		`;
		tbody.appendChild(tr);
	});
}

function updateGradeLevels() {
	const educationLevel = document.getElementById('educationLevel')?.value;
	const gradeSel = document.getElementById('gradeLevel');
	if (!gradeSel) return;
	gradeSel.innerHTML = '<option value="">Select Grade Level</option>';
	if (educationLevel && gradeLevels[educationLevel]) {
		gradeLevels[educationLevel].forEach(g => {
			const opt = document.createElement('option'); opt.value = g; opt.textContent = g; gradeSel.appendChild(opt);
		});
	}
}

function updateModalGradeLevels() {
	const educationLevel = document.getElementById('modalEducationLevel')?.value;
	const gradeSel = document.getElementById('modalGradeLevel');
	if (!gradeSel) return;
	gradeSel.innerHTML = '<option value="">Select Grade Level</option>';
	if (educationLevel && gradeLevels[educationLevel]) {
		gradeLevels[educationLevel].forEach(g => {
			const opt = document.createElement('option'); opt.value = g; opt.textContent = g; gradeSel.appendChild(opt);
		});
	}
}

function populateSections() {
	const selects = document.querySelectorAll('#section, #modalSection');
	selects.forEach(sel => {
		sel.innerHTML = '<option value="">Select Section</option>';
		sections.forEach(s => { const o = document.createElement('option'); o.value = s; o.textContent = s; sel.appendChild(o); });
	});
}

function setCurrentAcademicYear() {
	const current = new Date().getFullYear();
	const next = current + 1;
	const el = document.getElementById('academicYear');
	if (el) el.value = `${current}-${next}`;
}

function showNotification(message, type = 'success') {
	const n = document.createElement('div'); n.className = `notification ${type}`; n.textContent = message; document.body.appendChild(n);
	setTimeout(() => n.remove(), 3000);
}

function showAddStudentModal() {
	const modal = document.getElementById('studentModal');
	if (!modal) return;
	document.getElementById('modalTitle').textContent = 'Add New Student';
	const form = document.getElementById('studentForm'); if (form) form.reset();
	setCurrentAcademicYear();
	updateModalGradeLevels();
	modal.classList.add('active');
}

function closeModal() {
	const modal = document.getElementById('studentModal');
	if (!modal) return;
	modal.classList.remove('active');
	const form = document.getElementById('studentForm'); if (form) { form.reset(); delete form.dataset.editingId; }
}

async function loadStats() {
	try {
		const stats = await fetchJson('/admin/api/admin/students/stats');
		renderStats(stats);
	} catch (err) {
		console.error('Failed to load student stats:', err);
	}
}

async function loadStudents() {
	try {
		const educationLevel = document.getElementById('educationLevel')?.value || '';
		const gradeLevel = document.getElementById('gradeLevel')?.value || '';
		const section = document.getElementById('section')?.value || '';

		let url = '/admin/api/admin/students';
		const params = new URLSearchParams();
		if (educationLevel) params.append('educationLevel', educationLevel);
		if (gradeLevel) params.append('gradeLevel', gradeLevel);
		if (section) params.append('section', section);
		if ([...params].length) url += `?${params.toString()}`;

		const students = await fetchJson(url);
		renderTable(Array.isArray(students) ? students : []);
	} catch (err) {
		console.error('Failed to load students:', err);
		const tbody = document.getElementById('studentsTableBody');
		if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load students: ${err.message}</td></tr>`;
	}
}

// Map form fields (HTML ids) to API camelCase fields expected by studentRoutes controller
function mapFormToPayload(formEl) {
	const fd = new FormData(formEl);
	const raw = Object.fromEntries(fd.entries());
	return {
		firstName: raw.first_name || raw.firstName,
		middleName: raw.middle_name || raw.middleName || '',
		lastName: raw.last_name || raw.lastName,
		chineseName: raw.chinese_name || raw.chineseName || null,
		suffix: raw.suffix || null,
		gender: raw.gender || raw.Gender || null,
		dateOfBirth: raw.dateOfBirth || raw.date_of_birth || null,
		placeOfBirth: raw.placeOfBirth || raw.place_of_birth || null,
		address: raw.address || null,
		contactNumber: raw.contactNumber || raw.contact_number || null,
		email: raw.email || null,
		educationLevel: raw.modalEducationLevel || raw.educationLevel || raw.education_level || null,
		gradeLevel: raw.modalGradeLevel || raw.gradeLevel || raw.grade_level || null,
		section: raw.modalSection || raw.section || null,
		academicYear: raw.academicYear || raw.academic_year || null,
		fatherName: raw.fatherName || raw.father_name || null,
		fatherContact: raw.fatherContact || raw.father_contact || null,
		motherName: raw.motherName || raw.mother_name || null,
		motherContact: raw.motherContact || raw.mother_contact || null,
		guardianName: raw.guardianName || raw.guardian_name || null,
		guardianRelationship: raw.guardianRelationship || raw.guardian_relationship || null,
		guardianContact: raw.guardianContact || raw.guardian_contact || null
	};
}

async function handleStudentFormSubmit(e) {
	e.preventDefault();
	const form = e.target;
	const payload = mapFormToPayload(form);

	// Basic required validation (as controller expects)
	const required = ['firstName','lastName','gradeLevel','section','academicYear'];
	const missing = required.filter(f => !payload[f]);
	if (missing.length) {
		showNotification(`Missing required fields: ${missing.join(', ')}`, 'error');
		return;
	}

	try {
		const editingId = form.dataset.editingId;
		let res;
		if (editingId) {
			res = await fetch(`/admin/api/students/${editingId}`, {
				method: 'PUT',
				credentials: 'include',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
		} else {
			res = await fetch('/api/students', {
				method: 'POST',
				credentials: 'include',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
		}

		if (!res.ok) {
			const errBody = await res.json().catch(() => null);
			throw new Error(errBody && errBody.error ? errBody.error : `HTTP ${res.status}`);
		}

		showNotification('Student saved');
		closeModal();
		await loadStudents();
		await loadStats();
	} catch (err) {
		console.error('Error saving student:', err);
		showNotification('Failed to save student', 'error');
	}
}

async function editStudent(id) {
	try {
		const student = await fetchJson(`/admin/api/admin/students/${id}`);
		// Populate form fields where ids are present
		Object.keys(student).forEach(key => {
			const el = document.getElementById(key) || document.getElementById(camelToId(key));
			if (el) el.value = student[key];
		});
		// handle modal specific selects
		updateModalGradeLevels();
	document.getElementById('modalTitle').textContent = 'Edit Student';
	const form = document.getElementById('studentForm'); if (form) form.dataset.editingId = id;
	document.getElementById('studentModal').classList.add('active');
	} catch (err) {
		console.error('Failed to load student:', err);
		showNotification('Failed to load student details', 'error');
	}
}

function camelToId(str) {
	// convert camelCase or snake_case to existing id heuristics
	if (!str) return str;
	if (str.includes('_')) return str; // snake_case likely matches
	// camelCase -> snake_case
	return str.replace(/[A-Z]/g, m => '_' + m.toLowerCase());
}

async function viewStudent(id) {
	try {
		const s = await fetchJson(`/admin/api/admin/students/${id}`);
		showDetailModal(s);
	} catch (err) {
		console.error('Error viewing student:', err);
		showToast('Failed to load student details', 'error');
	}
}

// Toast helper
function ensureToastContainer() {
	let c = document.querySelector('.toast-container');
	if (!c) {
		c = document.createElement('div'); c.className = 'toast-container'; document.body.appendChild(c);
	}
	return c;
}

function showToast(msg, type = 'success', timeout = 3500) {
	const container = ensureToastContainer();
	const t = document.createElement('div'); t.className = `toast ${type === 'error' ? 'error' : ''}`;
	t.innerHTML = `<div class="toast-msg">${msg}</div><button class="toast-close">×</button>`;
	container.appendChild(t);
	t.querySelector('.toast-close').addEventListener('click', () => t.remove());
	setTimeout(() => t.remove(), timeout);
}

// Detail modal helper
function buildDetailModal() {
	// only build once
	if (document.querySelector('.detail-modal')) return;
	const wrapper = document.createElement('div'); wrapper.className = 'detail-modal';
	wrapper.innerHTML = `
		<div class="detail-backdrop"></div>
		<div class="detail-panel" role="dialog" aria-modal="true">
			<div class="detail-header">
				<div class="detail-title" id="detailTitle">Student Details</div>
				<button class="btn-close-detail" aria-label="Close">✕</button>
			</div>
			<div class="detail-body" id="detailBody"></div>
			<div class="detail-actions"><button class="btn-primary" id="detailCloseBtn">Close</button></div>
		</div>
	`;
	document.body.appendChild(wrapper);
	wrapper.querySelector('.detail-backdrop').addEventListener('click', () => wrapper.classList.remove('active'));
	wrapper.querySelector('.btn-close-detail').addEventListener('click', () => wrapper.classList.remove('active'));
	wrapper.querySelector('#detailCloseBtn').addEventListener('click', () => wrapper.classList.remove('active'));
	// keyboard: escape
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			const w = document.querySelector('.detail-modal'); if (w) w.classList.remove('active');
		}
	});
}

function showDetailModal(student) {
	buildDetailModal();
	const wrapper = document.querySelector('.detail-modal');
	const title = wrapper.querySelector('#detailTitle');
	const body = wrapper.querySelector('#detailBody');
	title.textContent = `${student.first_name || student.firstName || ''} ${student.last_name || student.lastName || ''}`;
	// build body grid of key/value
	const rows = [
		['Student Number', student.student_number ?? student.studentNumber ?? '—'],
		['Grade Level', student.grade_level ?? student.gradeLevel ?? '—'],
		['Section', student.section ?? '—'],
		['Status', student.enrollment_status ?? student.enrollmentStatus ?? '—'],
		['Date of Birth', student.date_of_birth ?? student.dateOfBirth ?? '—'],
		['Place of Birth', student.place_of_birth ?? student.placeOfBirth ?? '—'],
		['Email', student.email ?? '—'],
		['Address', student.address ?? '—']
	];
	body.innerHTML = rows.map(r => `<div class="detail-row"><strong>${r[0]}</strong><span>${r[1]}</span></div>`).join('');
	wrapper.classList.add('active');
}

async function searchStudents() {
	const q = document.getElementById('searchStudent')?.value || '';
	if (!q.trim()) return loadStudents();
	try {
		const res = await fetchJson(`/admin/api/admin/students/search?query=${encodeURIComponent(q)}`);
		renderTable(Array.isArray(res) ? res : []);
	} catch (err) {
		console.error('Search failed:', err);
		showNotification('Search failed', 'error');
	}
}

function setupEventListeners() {
	// Filters
	const edu = document.getElementById('educationLevel'); if (edu) edu.addEventListener('change', updateGradeLevels);
	const modalEdu = document.getElementById('modalEducationLevel'); if (modalEdu) modalEdu.addEventListener('change', updateModalGradeLevels);
	const grade = document.getElementById('gradeLevel'); if (grade) grade.addEventListener('change', loadStudents);
	const section = document.getElementById('section'); if (section) section.addEventListener('change', loadStudents);

	// Search
	const searchBtn = document.querySelector('.filter-section .btn-primary');
	if (searchBtn) searchBtn.addEventListener('click', searchStudents);
	const searchInput = document.getElementById('searchStudent'); if (searchInput) searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') searchStudents(); });

	// Table actions via delegation
	const tbody = document.getElementById('studentsTableBody');
	if (tbody) {
		tbody.addEventListener('click', (e) => {
			const viewBtn = e.target.closest('.btn-view');
			const editBtn = e.target.closest('.btn-edit');
			if (viewBtn) {
				const id = viewBtn.getAttribute('data-id'); if (id) viewStudent(id);
			} else if (editBtn) {
				const id = editBtn.getAttribute('data-id'); if (id) editStudent(id);
			}
		});
	}

	// Modal open/close
	const addBtn = document.querySelector('.action-buttons .btn-add'); if (addBtn) addBtn.addEventListener('click', showAddStudentModal);
	const closeBtn = document.querySelector('#studentModal .close'); if (closeBtn) closeBtn.addEventListener('click', closeModal);
	window.addEventListener('click', (e) => { const modal = document.getElementById('studentModal'); if (e.target === modal) closeModal(); });

	// Form submit
	const form = document.getElementById('studentForm'); if (form) form.addEventListener('submit', handleStudentFormSubmit);
}

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
	populateSections();
	setCurrentAcademicYear();
	setupEventListeners();
	await loadStats();
	await loadStudents();
});

