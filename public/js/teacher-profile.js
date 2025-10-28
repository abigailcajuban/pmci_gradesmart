// Common teacher profile and authentication handling
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('logoutModal');
    const confirmLogoutBtn = document.querySelector('.confirm-logout');
    const cancelLogoutBtn = document.querySelector('.cancel-logout');

    // Check authentication
    const token = localStorage.getItem('token') || getCookie('token');
    if (!token) {
        window.location.href = '/';
        return;
    }

    // Verify token and user role and populate avatar + username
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

        const name = data.user.name || '';
        const parts = name.trim().split(/\s+/);
        const lastName = parts.length ? parts.pop() : '';
        const lastNameInitial = lastName ? lastName[0].toUpperCase() : '';

        const avatarEl = document.getElementById('avatar');
        const usernameEl = document.getElementById('username');
        if (avatarEl) avatarEl.textContent = lastNameInitial;
        if (usernameEl) usernameEl.textContent = lastName;
    })
    .catch(() => {
        window.location.href = '/';
    });

    // Dropdown and logout behavior (shared)
    const avatarBtn = document.getElementById('avatarBtn');
    const dropdownMenu = document.getElementById('dropdownMenu');
    const logoutTrigger = document.getElementById('logoutTrigger');

    function closeDropdown() {
        if (dropdownMenu) dropdownMenu.style.display = 'none';
        if (avatarBtn) avatarBtn.setAttribute('aria-expanded', 'false');
        if (avatarBtn) avatarBtn.style.backgroundColor = '';
    }

    function openDropdown() {
        if (dropdownMenu) dropdownMenu.style.display = 'block';
        if (avatarBtn) avatarBtn.setAttribute('aria-expanded', 'true');
        if (avatarBtn) avatarBtn.style.backgroundColor = 'rgba(1, 104, 21, 0.06)';
    }

    if (avatarBtn) {
        avatarBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            if (isExpanded) closeDropdown(); else openDropdown();
        });
    }

    document.addEventListener('click', function(e) {
        if (!dropdownMenu || !avatarBtn) return;
        if (!dropdownMenu.contains(e.target) && !avatarBtn.contains(e.target)) {
            closeDropdown();
        }
    });

    if (logoutTrigger) {
        logoutTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            if (modal) {
                modal.classList.add('active');
                // also ensure it's visible if using modal overlay styles
                modal.style.display = 'flex';
            }
            closeDropdown();
        });
    }

    // Logout modal handlers
    if (cancelLogoutBtn) {
        cancelLogoutBtn.addEventListener('click', function(event) {
            event.preventDefault();
            if (modal) modal.classList.remove('active');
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
