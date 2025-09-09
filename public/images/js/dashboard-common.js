// Function to check if user is logged in and on correct dashboard
function checkAuth() {
    console.log('Checking authentication...');
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    console.log('Token exists:', !!token);
    console.log('User data exists:', !!userStr);
    
    if (!token || !userStr) {
        console.log('No auth data found, redirecting to login');
        window.location.href = '/';
        return null;
    }

    try {
        const user = JSON.parse(userStr);
        console.log('User role:', user.role);
        
        // Validate user role
        if (!['student', 'teacher', 'admin'].includes(user.role)) {
            console.error('Invalid role:', user.role);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
            return null;
        }
        
        const currentPath = window.location.pathname;
        const expectedPath = `/dashboard/${user.role}`;
        
        // Only redirect if we're on the login page or wrong dashboard type
        if (currentPath === '/login.html' || 
            (currentPath.startsWith('/dashboard/') && !currentPath.startsWith(`/dashboard/${user.role}`))) {
            console.log('Redirecting to correct dashboard:', expectedPath);
            window.location.replace(expectedPath);
            return null;
        }
        
        // Set the authentication header for all fetch requests
        const originalFetch = window.fetch;
        window.fetch = function() {
            let [url, config] = arguments;
            config = config || {};
            config.headers = config.headers || {};
            config.headers['Authorization'] = `Bearer ${token}`;
            
            // Add leading slash if URL doesn't start with http or /
            if (!url.startsWith('http') && !url.startsWith('/')) {
                url = '/' + url;
            }
            
            console.log('Making authenticated request to:', url);
            return originalFetch(url, config);
        };

    // Display username and avatar
    const usernameElement = document.getElementById('username');
    const avatarElement = document.getElementById('avatar');
    
    if (usernameElement) {
        usernameElement.textContent = user.name || user.username;
    }
    
    if (avatarElement) {
        // Get the last name
        const lastName = user.lastName || (user.name ? user.name.split(' ').pop() : '');
        if (lastName) {
            avatarElement.textContent = lastName.charAt(0).toUpperCase();
            avatarElement.classList.add('avatar-circle');
        }
    }

        return { token, user };
    } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.replace('/login.html');
        return null;
    }
}

// Load user data
async function loadDashboardData() {
    const auth = checkAuth();
    if (!auth || !auth.user) {
        console.log('Not authenticated, skipping data load');
        return;
    }
    
    try {
        console.log('Loading dashboard data for role:', auth.user.role);
        const response = await fetch(`/api/dashboard/${auth.user.role}/data`);
        
        if (!response.ok) {
            throw new Error('Failed to load dashboard data');
        }
        
        const data = await response.json();
        console.log('Dashboard data loaded:', data);
        
        // Update dashboard content based on the data
        if (typeof updateDashboardContent === 'function') {
            updateDashboardContent(data);
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing dashboard...');
    const auth = checkAuth();
    if (auth && auth.user) {
        loadDashboardData();
    }
});
