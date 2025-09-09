document.addEventListener('DOMContentLoaded', function() {
    // Load navigation
    fetch('/components/admin-nav.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('nav-placeholder').innerHTML = data;
            setActiveNavItem();
        });

    // Set active navigation item based on current page
    function setActiveNavItem() {
        const currentPath = window.location.pathname;
        let activeId = 'nav-dashboard'; // default

        if (currentPath.includes('/users')) activeId = 'nav-users';
        else if (currentPath.includes('/grades')) activeId = 'nav-grades';
        else if (currentPath.includes('/academic')) activeId = 'nav-academic';
        else if (currentPath.includes('/requests')) activeId = 'nav-requests';
        else if (currentPath.includes('/announcements')) activeId = 'nav-announcements';

        const activeItem = document.getElementById(activeId);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    // Handle logout
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            // Add your logout logic here
            window.location.href = '/auth/logout';
        });
    }
});

// Function to handle user logout
function logout() {
    // Add your logout logic here
    window.location.href = '/auth/logout';
}
