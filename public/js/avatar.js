// Handle user avatar display
function initializeAvatar() {
    const avatarElement = document.getElementById('avatar');
    if (!avatarElement) return;

    const userStr = localStorage.getItem('user');
    if (!userStr) return;

    try {
        const user = JSON.parse(userStr);
        // Get the last name
        const lastName = user.lastName || (user.name ? user.name.split(' ').pop() : '');
        if (lastName) {
            avatarElement.textContent = lastName.charAt(0).toUpperCase();
            avatarElement.classList.add('avatar-circle');
        }
    } catch (error) {
        console.error('Error initializing avatar:', error);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeAvatar);
