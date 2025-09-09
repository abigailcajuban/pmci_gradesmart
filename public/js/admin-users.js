document.addEventListener('DOMContentLoaded', function() {
    // Initialize search functionality
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', filterUsers);
    }

    // Add User Button Click Handler
    const addUserBtn = document.querySelector('.add-user-btn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', showAddUserModal);
    }

    // Action Button Click Handlers
    document.addEventListener('click', function(e) {
        if (e.target.closest('.action-btn.edit')) {
            const row = e.target.closest('tr');
            const userData = getUserDataFromRow(row);
            showEditUserModal(userData);
        } else if (e.target.closest('.action-btn.delete')) {
            const row = e.target.closest('tr');
            const userData = getUserDataFromRow(row);
            showDeleteConfirmation(userData);
        }
    });
});

// Filter users based on search input
function filterUsers(e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#usersTableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Get user data from table row
function getUserDataFromRow(row) {
    const cells = row.cells;
    return {
        name: cells[0].textContent,
        role: cells[1].querySelector('.role-badge').textContent,
        email: cells[2].textContent,
        status: cells[3].querySelector('.status-badge').textContent,
        lastLogin: cells[4].textContent
    };
}

// Show Add User Modal
function showAddUserModal() {
    // Implement your modal logic here
    console.log('Opening add user modal');
}

// Show Edit User Modal
function showEditUserModal(userData) {
    // Implement your modal logic here
    console.log('Opening edit user modal for:', userData);
}

// Show Delete Confirmation
function showDeleteConfirmation(userData) {
    // Implement your confirmation modal logic here
    console.log('Confirming deletion for:', userData);
}

// Update User Stats
function updateUserStats() {
    // This function would typically fetch the latest stats from your backend
    // and update the stats cards
    const stats = {
        totalUsers: document.querySelector('.stat-card:nth-child(1) .stat-value'),
        activeUsers: document.querySelector('.stat-card:nth-child(2) .stat-value'),
        newUsers: document.querySelector('.stat-card:nth-child(3) .stat-value'),
        pendingApprovals: document.querySelector('.stat-card:nth-child(4) .stat-value')
    };

    // Update stats (in a real app, these values would come from your backend)
    if (stats.totalUsers) stats.totalUsers.textContent = '256';
    if (stats.activeUsers) stats.activeUsers.textContent = '230';
    if (stats.newUsers) stats.newUsers.textContent = '24';
    if (stats.pendingApprovals) stats.pendingApprovals.textContent = '8';
}
