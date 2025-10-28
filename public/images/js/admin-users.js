// DOM Elements
const usersTableBody = document.getElementById('usersTableBody');
const addUserBtn = document.querySelector('.add-user-btn');
const logoutBtn = document.querySelector('.logout-btn');
const usernameSpan = document.getElementById('username');

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    loadUserProfile();
});

addUserBtn.addEventListener('click', showAddUserModal);
logoutBtn.addEventListener('click', handleLogout);

// Functions
async function loadUsers() {
    try {
            const response = await fetch('/admin/api/users');
        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }
        const users = await response.json();
        displayUsers(users);
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to load users. Please try again.');
    }
}

function displayUsers(users) {
    usersTableBody.innerHTML = '';
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.role}</td>
            <td>${user.email}</td>
            <td><span class="status-badge ${user.status}">${user.status}</span></td>
            <td class="actions">
                <button onclick="editUser(${user.id})" class="btn-edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteUser(${user.id})" class="btn-delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        usersTableBody.appendChild(row);
    });
}

async function showAddUserModal() {
    // Create modal HTML
            const response = await fetch('/admin/api/users', {
        <div class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Add New User</h2>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    <form id="addUserForm">
                        <div class="form-group">
                            <label for="name">Name</label>
                            <input type="text" id="name" required>
                        </div>
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" required>
                        </div>
                        <div class="form-group">
                            <label for="role">Role</label>
                            <select id="role" required>
                                <option value="admin">Admin</option>
                                <option value="teacher">Teacher</option>
                                <option value="student">Student</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="password">Password</label>
                            <input type="password" id="password" required>
                        </div>
                        <div class="form-actions">
                            <button type="submit" class="btn-submit">Add User</button>
                            <button type="button" class="btn-cancel">Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    // Add modal to DOM
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Get modal elements
            const response = await fetch(`/admin/api/users/${userId}`);
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.querySelector('.btn-cancel');
    const form = document.getElementById('addUserForm');

    // Show modal
    modal.style.display = 'block';

    // Close modal handlers
    closeBtn.onclick = () => {
        modal.remove();
    };

    cancelBtn.onclick = () => {
        modal.remove();
    };

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.remove();
        }
    };

    // Form submit handler
    form.onsubmit = async (e) => {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            role: document.getElementById('role').value,
            password: document.getElementById('password').value
        };

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error('Failed to add user');
            }

            await loadUsers();
            modal.remove();
                    const response = await fetch(`/admin/api/users/${userId}`, {
            console.error('Error:', error);
            alert('Failed to add user. Please try again.');
        }
    };
}

async function editUser(userId) {
    try {
        const response = await fetch(`/admin/api/users/${userId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch user details');
        }
        
        const user = await response.json();
        
        // Create modal HTML
        const modalHTML = `
            <div class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Edit User</h2>
                        <span class="close">&times;</span>
                    </div>
                    <div class="modal-body">
                        <form id="editUserForm">
                            <div class="form-group">
                                <label for="editName">Name</label>
                                <input type="text" id="editName" value="${user.name}" required>
                            </div>
                            <div class="form-group">
                                <label for="editEmail">Email</label>
                                <input type="email" id="editEmail" value="${user.email}" required>
                            </div>
                            <div class="form-group">
                                <label for="editRole">Role</label>
                                <select id="editRole" required>
                                    <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                                    <option value="teacher" ${user.role === 'teacher' ? 'selected' : ''}>Teacher</option>
                                    <option value="student" ${user.role === 'student' ? 'selected' : ''}>Student</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="editStatus">Status</label>
                                <select id="editStatus" required>
                                    <option value="active" ${user.status === 'active' ? 'selected' : ''}>Active</option>
                                    <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                                </select>
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn-submit">Save Changes</button>
                                <button type="button" class="btn-cancel">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        // Add modal to DOM
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Get modal elements
        const modal = document.querySelector('.modal');
        const closeBtn = document.querySelector('.close');
        const cancelBtn = document.querySelector('.btn-cancel');
        const form = document.getElementById('editUserForm');

        // Show modal
        modal.style.display = 'block';

        // Close modal handlers
        closeBtn.onclick = () => {
            modal.remove();
        };

        cancelBtn.onclick = () => {
            modal.remove();
        };

        window.onclick = (event) => {
            if (event.target === modal) {
                modal.remove();
            }
        };

        // Form submit handler
        form.onsubmit = async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('editName').value,
                email: document.getElementById('editEmail').value,
                role: document.getElementById('editRole').value,
                status: document.getElementById('editStatus').value
            };

            try {
                const response = await fetch(`/admin/api/users/${userId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                if (!response.ok) {
                    throw new Error('Failed to update user');
                }

                await loadUsers();
                modal.remove();
            } catch (error) {
                console.error('Error:', error);
                alert('Failed to update user. Please try again.');
            }
        };
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to load user details. Please try again.');
    }
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    try {
            const response = await fetch(`/admin/api/users/${userId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete user');
        }

        await loadUsers();
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to delete user. Please try again.');
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch('/api/auth/profile');
        if (!response.ok) {
            throw new Error('Failed to fetch profile');
        }
        const profile = await response.json();
        usernameSpan.textContent = profile.name;
    } catch (error) {
        console.error('Error:', error);
    }
}

async function handleLogout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });

        if (!response.ok) {
            throw new Error('Logout failed');
        }

        window.location.href = '/login.html';
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to logout. Please try again.');
    }
}
