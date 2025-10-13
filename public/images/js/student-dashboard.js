// Initialize dashboard
document.addEventListener('DOMContentLoaded', async function() {
    const auth = checkAuth();
    if (!auth) return;

    const user = auth.user;
    // Prefer showing the user's last name beside the avatar
    const usernameEl = document.getElementById('username');
    const avatarEl = document.getElementById('avatar');

    const lastName = user.lastName || (user.name ? user.name.split(' ').pop() : '');
    if (usernameEl) usernameEl.textContent = lastName || user.username || '';

    // Set avatar to show last name initial
    if (avatarEl && lastName) {
        avatarEl.textContent = lastName.charAt(0).toUpperCase();
    } else if (avatarEl && user.username) {
        avatarEl.textContent = user.username.charAt(0).toUpperCase();
    }

    // Initialize charts
    initializeCharts();

    // Load dashboard data
    await loadDashboardData();
});

// Initialize Chart.js charts
function initializeCharts() {
    // Grade Distribution Chart
    const gradeCtx = document.getElementById('gradeDistribution').getContext('2d');
    new Chart(gradeCtx, {
        type: 'pie',
        data: {
            labels: ['A', 'B', 'C', 'D', 'F'],
            datasets: [{
                data: [30, 25, 20, 15, 10],
                backgroundColor: [
                    '#4CAF50',
                    '#8BC34A',
                    '#FFC107',
                    '#FF9800',
                    '#F44336'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });

    // Attendance Chart
    const attendanceCtx = document.getElementById('attendanceChart').getContext('2d');
    new Chart(attendanceCtx, {
        type: 'doughnut',
        data: {
            labels: ['Present', 'Absent', 'Late'],
            datasets: [{
                data: [85, 10, 5],
                backgroundColor: [
                    '#4CAF50',
                    '#F44336',
                    '#FFC107'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

// Load dashboard data from the server
async function loadDashboardData() {
    try {
        const response = await makeAuthenticatedRequest('/api/student/dashboard');
        if (!response.ok) {
            throw new Error('Failed to fetch dashboard data');
        }

        const data = await response.json();
        updateDashboard(data);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Update dashboard with received data
function updateDashboard(data) {
    // Update stats
    document.getElementById('overall-gpa').textContent = data.gpa || '0.00';
    document.getElementById('total-courses').textContent = data.totalCourses || '0';
    document.getElementById('pending-assignments').textContent = data.pendingAssignments || '0';

    // Update recent grades
    const recentGrades = document.getElementById('recent-grades');
    if (data.recentGrades && data.recentGrades.length > 0) {
        recentGrades.innerHTML = data.recentGrades.map(grade => `
            <div class="grade-item">
                <div class="grade-subject">${grade.subject}</div>
                <div class="grade-value">${grade.value}</div>
            </div>
        `).join('');
    } else {
        recentGrades.innerHTML = '<p>No recent grades</p>';
    }

    // Update upcoming assignments
    const upcomingAssignments = document.getElementById('upcoming-assignments');
    if (data.upcomingAssignments && data.upcomingAssignments.length > 0) {
        upcomingAssignments.innerHTML = data.upcomingAssignments.map(assignment => `
            <div class="assignment-item">
                <div class="assignment-title">${assignment.title}</div>
                <div class="assignment-due">Due: ${new Date(assignment.dueDate).toLocaleDateString()}</div>
            </div>
        `).join('');
    } else {
        upcomingAssignments.innerHTML = '<p>No upcoming assignments</p>';
    }
}
