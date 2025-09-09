// Ensure event listeners are only added once
let isLogoutInitialized = false;

// Logout Modal Functions
function initializeLogout() {
    if (isLogoutInitialized) return;

    console.log('Initializing logout functionality...');
    const modal = document.getElementById('logoutModal');
    const logoutBtn = document.querySelector('.logout-btn');
    const confirmLogoutBtn = document.querySelector('.confirm-logout');
    const cancelLogoutBtn = document.querySelector('.cancel-logout');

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
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            // Clear local storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // Redirect to login page
            window.location.href = '/';
        } else {
            console.error('Logout failed');
        }
    } catch (error) {
        console.error('Error during logout:', error);
    }
}
