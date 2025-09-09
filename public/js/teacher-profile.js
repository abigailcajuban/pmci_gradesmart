// Common teacher profile and authentication handling
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('logoutModal');
    const logoutBtn = document.querySelector('.logout-btn');
    const confirmLogoutBtn = document.querySelector('.confirm-logout');
    const cancelLogoutBtn = document.querySelector('.cancel-logout');
    
    // Check authentication
    const token = localStorage.getItem('token') || getCookie('token');
    if (!token) {
        window.location.href = '/';
        return;
    }

    // Verify token and user role
    fetch('/api/auth/verify', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(res => res.json())
    .then(data => {
        if (!data.valid || data.user.role !== 'teacher') {
            window.location.href = '/';
            return;
        }
        // Set avatar initial
        const name = data.user.name;
        const lastNameInitial = name.split(' ').pop()[0];
        document.getElementById('avatar').textContent = lastNameInitial;
    })
    .catch(() => {
        window.location.href = '/';
    });

    // Setup logout handlers
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(event) {
            event.preventDefault();
            modal.classList.add('active');
        });
    }

    if (cancelLogoutBtn) {
        cancelLogoutBtn.addEventListener('click', function(event) {
            event.preventDefault();
            modal.classList.remove('active');
        });
    }

    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener('click', async function(event) {
            event.preventDefault();
            try {
                // Clear local storage
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                // Clear cookies
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                // Redirect to login page
                window.location.href = '/';
            } catch (error) {
                console.error('Error during logout:', error);
            }
        });
    }
});

// Helper function to get cookie value
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}
