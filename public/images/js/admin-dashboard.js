// Initialize dashboard when page loads
window.addEventListener('load', async function() {
    const user = checkAuth();
    if (!user) return;
    
    // Display username
    document.getElementById('username').textContent = user.username;
    
    try {
        // Fetch dashboard data
        const response = await makeAuthenticatedRequest('/dashboard/admin/data');
        if (!response) return;
        
        const data = await response.json();
        updateDashboardContent(data);
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
    }
});

// Add user button handler
document.getElementById('add-user-btn').addEventListener('click', async () => {
    try {
        // Show a modal or form to add user (implement this later)
        const username = prompt('Enter username:');
        if (!username) return;
        
        const role = prompt('Enter role (student/teacher):');
        if (!role || !['student', 'teacher'].includes(role.toLowerCase())) {
            alert('Invalid role. Must be student or teacher.');
            return;
        }

        const response = await makeAuthenticatedRequest('/api/users', {
            method: 'POST',
            body: JSON.stringify({ username, role: role.toLowerCase() })
        });

        if (response && response.ok) {
            // Refresh the dashboard
            window.location.reload();
        }
    } catch (error) {
        console.error('Failed to add user:', error);
    }
});

// Add class button handler
document.getElementById('add-class-btn').addEventListener('click', async () => {
    try {
        // Show a modal or form to add class (implement this later)
        const className = prompt('Enter class name:');
        if (!className) return;

        const response = await makeAuthenticatedRequest('/api/classes', {
            method: 'POST',
            body: JSON.stringify({ name: className })
        });

        if (response && response.ok) {
            // Refresh the dashboard
            window.location.reload();
        }
    } catch (error) {
        console.error('Failed to add class:', error);
    }
});
