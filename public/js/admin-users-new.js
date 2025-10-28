// --- Clean admin users script ---
// Fetch users and render the Manage Users table. Simple, robust and single-entry point.
document.addEventListener('DOMContentLoaded', () => {
    initUsersPage();
    initAddUserModal();
});

async function initUsersPage() {
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return console.warn('usersTableBody not found');

    // show loading
    tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center">Loading users&hellip;</td></tr>';

    try {
    const res = await fetch('/admin/api/users', { credentials: 'include' });
        if (!res.ok) {
            const err = await safeJson(res);
            console.error('API error fetching users:', err);
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:red">Failed to load users</td></tr>';
            return;
        }

        const users = await res.json();
        renderUsers(users || []);
    } catch (err) {
        console.error('Fetch error:', err);
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:red">Error loading users</td></tr>';
    }
}

async function safeJson(response) {
    try {
        return await response.json();
    } catch (e) {
        return { error: 'invalid_json', status: response.status };
    }
}

function renderUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    // update stats if elements exist
    const totalEl = document.getElementById('total-users');
    const activeEl = document.getElementById('active-users');
    const newEl = document.getElementById('new-users');
    if (totalEl) totalEl.textContent = users.length;
    if (activeEl) activeEl.textContent = users.filter(u => (u.status || 'active') === 'active').length;
    if (newEl) newEl.textContent = users.filter(u => {
        const created = u.createdAt ? new Date(u.createdAt) : null;
        if (!created) return false;
        const monthAgo = new Date(); monthAgo.setMonth(monthAgo.getMonth() - 1);
        return created > monthAgo;
    }).length;

    if (!users.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center">No users found</td></tr>`;
        return;
    }

    tbody.innerHTML = '';
    users.forEach(u => {
        const tr = document.createElement('tr');
        const name = escapeHtml(u.name || u.username || '—');
        const role = escapeHtml((u.role || 'student').toString());
        const email = escapeHtml(u.email || '');
        const status = escapeHtml(u.status || 'active');
        const lastLogin = formatDate(u.lastLogin || u.updatedAt || u.createdAt);

        tr.innerHTML = `
            <td><input type="checkbox" class="user-select" data-id="${u.id}"></td>
            <td>${name}</td>
            <td><span class="role-badge ${role.toLowerCase()}">${role}</span></td>
            <td>${email}</td>
            <td><span class="status-badge ${status.toLowerCase()}">${status}</span></td>
            <td>${lastLogin}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" data-id="${u.id}" onclick="editUser(${u.id})"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" data-id="${u.id}" onclick="deleteUser(${u.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>`;
        tbody.appendChild(tr);
    });

    // wire simple client-side search
    const search = document.getElementById('searchInput');
    if (search) {
        search.addEventListener('input', () => {
            const term = search.value.toLowerCase();
            Array.from(tbody.querySelectorAll('tr')).forEach(row => {
                row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
            });
        });
    }
}

function initAddUserModal() {
    const addBtn = document.querySelector('.btn-add');
    const modal = document.getElementById('addUserModal');
    const form = document.getElementById('addUserForm');
    const cancelBtn = modal.querySelector('.cancel-add');

    // Open modal
    addBtn.addEventListener('click', () => {
        modal.style.display = 'flex';
    });

    // Close modal
    cancelBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        form.reset();
    });

    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('.confirm-add');
        submitBtn.disabled = true;

        const formData = {
            name: form.name.value,
            email: form.email.value,
            role: form.role.value,
            password: form.password.value
        };

        // Include teacher-specific fields when creating a teacher
        if (formData.role === 'teacher') {
            formData.gradeLevel = form.gradeLevel ? form.gradeLevel.value : '';
            formData.section = form.section ? form.section.value : '';
        }

        try {
            console.log('Sending user data:', formData);
            const response = await fetch('/admin/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(formData)
            });

            let data;
            try { data = await response.json(); } catch (e) { data = null; }
            console.log('Server response:', { status: response.status, data });

            if (response.ok) {
                showToast('User created successfully', 'success');
                modal.style.display = 'none';
                form.reset();
                initUsersPage(); // Refresh the users list
            } else {
                // Prefer explicit error message from server
                const errorMessage = (data && (data.error || data.message)) || response.statusText || `Error ${response.status}`;
                console.error('Server error:', errorMessage, 'raw:', data);
                showToast(errorMessage, 'error');
            }
        } catch (error) {
            console.error('Error creating user (network):', error);
            showToast('Network error: Failed to create user', 'error');
        } finally {
            submitBtn.disabled = false;
        }
    });
}

function showToast(message, type = 'success') {
    Toastify({
        text: message,
        duration: 4000,
        close: true,
        gravity: "top",
        position: "right",
        className: type,
        backgroundColor: type === 'success' ? "#103b24" : "#dc2626",
        stopOnFocus: true,
        onClick: function(){} // Prevents errors on mobile
    }).showToast();
}

function formatDate(d){
    if (!d) return '—';
    const date = new Date(d);
    return date.toLocaleString();
}

function escapeHtml(unsafe){
    if (!unsafe) return '';
    return unsafe.toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

function editUser(id){
    window.location.href = `/admin/users/edit/${id}`;
}

async function deleteUser(id){
    if (!confirm('Delete user?')) return;
    try{
    const res = await fetch(`/admin/api/users/${id}`,{ method: 'DELETE' });
        if (!res.ok) throw new Error('delete failed');
        // refresh list
        await initUsersPage();
    }catch(e){ console.error(e); alert('Failed to delete user'); }
}

// Show/hide teacher-specific fields and populate sections based on grade
document.addEventListener('DOMContentLoaded', () => {
    const roleSelect = document.getElementById('role');
    const teacherFields = document.getElementById('teacherFields');
    const gradeSelect = document.getElementById('gradeLevel');
    const sectionSelect = document.getElementById('section');

    const sectionsMap = {
        'Nursery': ['Siberian'],
        'Grade 1': ['Jose Rizal'],
        'Grade 2': ['Andres Bonifacio'],
        'Grade 3': ['Diego Silang'],
        'Grade 4': ['Vicente Lim'],
        'Grade 5': ['Lapu-Lapu'],
        'Grade 6': ['Juan Luna'],
        'Grade 7': ['Yue Fei'],
        'Grade 8': ['Sun Tzu'],
        'Grade 9': ['Wu Zhao'],
        'Grade 10': ['Confucius'],
        'Grade 11 - GAS': ['Lao Tzu'],
        'Grade 11 - ABM': ['Lao Tzu'],
        'Grade 12 - GAS': ['Lao Tzu'],
        'Grade 12 - ABM': ['Lao Tzu']
    };

    function updateTeacherFields() {
        const role = roleSelect.value;
        if (role === 'teacher') {
            teacherFields.style.display = 'block';
        } else {
            teacherFields.style.display = 'none';
        }
    }

    function updateSections() {
        const grade = gradeSelect.value;
        sectionSelect.innerHTML = '<option value="" disabled selected>Select section</option>';
        if (!grade) return;
        const opts = sectionsMap[grade] || [];
        opts.forEach(s => {
            const o = document.createElement('option');
            o.value = s;
            o.textContent = s;
            sectionSelect.appendChild(o);
        });
    }

    if (roleSelect) {
        roleSelect.addEventListener('change', updateTeacherFields);
        updateTeacherFields();
    }
    if (gradeSelect) {
        gradeSelect.addEventListener('change', updateSections);
    }
});