// Handle user avatar display and dropdown behavior
function initializeAvatarAndHeader() {
    const avatarElement = document.getElementById('avatar');
    const usernameElement = document.getElementById('username');

    const userStr = localStorage.getItem('user');
    if (!userStr) return;

    let user = null;
    try {
        user = JSON.parse(userStr);
    } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return;
    }

    // Determine display name (try multiple common fields)
    const lastName = user.lastName || user.last_name || user.lastname || user.surname || user.familyName || (user.name ? user.name.split(' ').pop() : '') || user.username || '';

    // If avatar element exists, set initial letter
    if (avatarElement) {
        const initial = (lastName && lastName.length) ? lastName.charAt(0).toUpperCase() : (user.username ? user.username.charAt(0).toUpperCase() : '');
        avatarElement.textContent = initial;
        avatarElement.classList.add('avatar-circle');
    }

    // Show last name (or fallback) beside avatar
    if (usernameElement) {
        usernameElement.textContent = lastName || user.username || user.name || '';
    }

    // Setup dropdown behavior
    setupHeaderDropdown();
}

function setupHeaderDropdown() {
    const avatarBtn = document.getElementById('avatarBtn');
    const dropdownMenu = document.getElementById('dropdownMenu');
    const logoutTrigger = document.getElementById('logoutTrigger');
    const logoutModal = document.getElementById('logoutModal');
    const confirmLogoutBtn = document.querySelector('.confirm-logout');
    const cancelLogoutBtn = document.querySelector('.cancel-logout');

    if (!avatarBtn || !dropdownMenu) return;

    function closeDropdown() {
        dropdownMenu.classList.remove('show');
        // Reset positioning and hide
        dropdownMenu.style.top = '';
        dropdownMenu.style.left = '';
        dropdownMenu.style.right = '';
        dropdownMenu.style.position = '';
        dropdownMenu.style.zIndex = '';
        dropdownMenu.style.visibility = 'hidden';
        dropdownMenu.style.display = 'none';
        if (avatarBtn) avatarBtn.setAttribute('aria-expanded', 'false');
    }

    function openDropdown() {
        // Temporarily show menu to measure
        dropdownMenu.style.display = 'block';
        dropdownMenu.style.visibility = 'hidden';
        dropdownMenu.style.position = 'fixed';

        const rect = avatarBtn.getBoundingClientRect();
        const menuRect = dropdownMenu.getBoundingClientRect();

        const spacing = 8;
        let top = rect.bottom + spacing;
        let left = rect.right - menuRect.width;

        // Clamp left so menu stays in viewport
        const minLeft = 8;
        const maxLeft = Math.max(8, window.innerWidth - menuRect.width - 8);
        left = Math.min(Math.max(left, minLeft), maxLeft);

        // If menu would overflow bottom, show above avatar
        if (top + menuRect.height > window.innerHeight - 8) {
            top = rect.top - menuRect.height - spacing;
            if (top < 8) top = 8;
        }

        dropdownMenu.style.top = `${Math.round(top)}px`;
        dropdownMenu.style.left = `${Math.round(left)}px`;
        dropdownMenu.style.right = '';
        dropdownMenu.style.zIndex = '2200';
        dropdownMenu.style.visibility = 'visible';
        dropdownMenu.classList.add('show');
        if (avatarBtn) avatarBtn.setAttribute('aria-expanded', 'true');
    }

    avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dropdownMenu.classList.contains('show')) {
            closeDropdown();
        } else {
            openDropdown();
        }
    });

    // Support keyboard activation (Enter / Space)
    avatarBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            if (dropdownMenu.classList.contains('show')) {
                closeDropdown();
            } else {
                openDropdown();
            }
        }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (!avatarBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
            closeDropdown();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDropdown();
        }
    });

    // Reposition on resize/scroll while open
    window.addEventListener('resize', () => {
        if (dropdownMenu.classList.contains('show')) {
            // Recalculate position
            openDropdown();
        }
    });
    window.addEventListener('scroll', () => {
        if (dropdownMenu.classList.contains('show')) {
            openDropdown();
        }
    }, true);

    // Logout trigger shows modal
    if (logoutTrigger && logoutModal) {
        logoutTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            logoutModal.style.display = 'flex';
            closeDropdown();
        });
    }

    // Confirm/cancel logout buttons
    if (cancelLogoutBtn && logoutModal) {
        cancelLogoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logoutModal.style.display = 'none';
        });
    }

    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            try {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            } catch (err) {
                console.error('Error clearing auth on logout:', err);
            }
            window.location.href = '/';
        });
    }
}

// Initialize when DOM is loaded. If the script is injected after DOMContentLoaded,
// call the initializer immediately so handlers are attached.
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAvatarAndHeader);
} else {
    // DOM already ready
    initializeAvatarAndHeader();
}

// Small debug to indicate script loaded
try { console.debug('avatar.js loaded'); } catch(e) {}
