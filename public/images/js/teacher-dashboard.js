// Initialize dashboard when page loads
window.addEventListener('load', async function() {
    const user = checkAuth();
    if (!user) return;
    
    // Display username
    document.getElementById('username').textContent = user.username;
    
    try {
        // Fetch dashboard data
        const response = await makeAuthenticatedRequest('/dashboard/teacher/data');
        if (!response) return;
        
        const data = await response.json();
        updateDashboardContent(data);
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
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
