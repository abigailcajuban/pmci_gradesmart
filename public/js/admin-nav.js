
document.addEventListener('DOMContentLoaded', function() {
    // Load navigation safely
    (async function loadNav(){
        try {
            const resp = await fetch('/components/admin-nav.html');
            if (!resp.ok) {
                console.warn('admin-nav.html not found', resp.status);
                return;
            }
            const data = await resp.text();
            const placeholder = document.getElementById('nav-placeholder');
            if (!placeholder) {
                console.warn('nav-placeholder element not present on page');
                return;
            }
            placeholder.innerHTML = data;
            setActiveNavItem();
            initializeNavToggle();
        } catch (err) {
            console.error('Failed to load admin nav:', err);
        }
    })();
    
    // Initialize navigation toggle
    function initializeNavToggle() {
        const navToggle = document.querySelector('.nav-toggle');
        const sidebar = document.querySelector('.sidebar');
        const mainContent = document.querySelector('.main-content');

        if (navToggle && sidebar && mainContent) {
            // Load saved state
            const isSidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
            if (isSidebarCollapsed) {
                sidebar.classList.add('collapsed');
                mainContent.classList.add('expanded');
                navToggle.classList.add('active');
            }

            navToggle.addEventListener('click', function() {
                sidebar.classList.toggle('collapsed');
                mainContent.classList.toggle('expanded');
                navToggle.classList.toggle('active');
                
                // Save state
                localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
            });
        }
    }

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
