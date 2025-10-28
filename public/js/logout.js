// Ensure event listeners are only added once
let isLogoutInitialized = false;

// Logout Modal Functions
function initializeLogout() {
    if (isLogoutInitialized) return;
    // safe-guard: ensure modal exists before wiring handlers
    const modal = document.getElementById('logoutModal');
    const logoutBtn = document.querySelector('.logout-btn');
    const confirmLogoutBtn = document.querySelector('.confirm-logout');
    const cancelLogoutBtn = document.querySelector('.cancel-logout');

    if (!modal) {
        // nothing to wire on pages without the modal
        isLogoutInitialized = true;
        return;
    }

    if (logoutBtn) {
        logoutBtn.removeAttribute('onclick');
        const clickHandler = function(event) {
            event.preventDefault();
            event.stopPropagation();
            modal.classList.add('active');
        };
        logoutBtn.addEventListener('click', clickHandler, false);
    }

    if (cancelLogoutBtn) {
        cancelLogoutBtn.removeAttribute('onclick');
        const clickHandler = function(event) {
            event.preventDefault();
            event.stopPropagation();
            modal.classList.remove('active');
        };
        cancelLogoutBtn.addEventListener('click', clickHandler, false);
    }

    if (confirmLogoutBtn) {
        confirmLogoutBtn.removeAttribute('onclick');
        const clickHandler = function(event) {
            event.preventDefault();
            event.stopPropagation();
            handleLogout();
        };
        confirmLogoutBtn.addEventListener('click', clickHandler, false);
    }

    isLogoutInitialized = true;
}

document.addEventListener('DOMContentLoaded', initializeLogout);

async function handleLogout() {
    try {
        const confirmBtn = document.querySelector('.confirm-logout');
        if (confirmBtn) {
            confirmBtn.disabled = true;
            confirmBtn.setAttribute('aria-busy', 'true');
        }

        // Include credentials so cookie-based sessions are cleared server-side
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin'
        });

        if (!response.ok) {
            // try to extract an error message if provided
            let msg = 'Logout failed';
            try {
                const data = await response.json();
                if (data && data.message) msg = data.message;
            } catch (e) {
                // ignore JSON parse errors
            }
            console.error(msg);
            alert(msg);
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.removeAttribute('aria-busy');
            }
            return;
        }

        // Clear local storage and navigate away on success
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    } catch (error) {
        console.error('Error during logout:', error);
        alert('An error occurred while logging out. Please try again.');
        const confirmBtn = document.querySelector('.confirm-logout');
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.removeAttribute('aria-busy');
        }
    }
}
