// Function to handle announcement form submission
document.addEventListener('DOMContentLoaded', function() {
    const announcementForm = document.getElementById('announcementForm');
    const announcementsList = document.getElementById('announcementsList');
    const cancelEditBtn = document.createElement('button');
    
    // Set up cancel edit button
    cancelEditBtn.textContent = 'Cancel Edit';
    cancelEditBtn.type = 'button';
    cancelEditBtn.className = 'cancel-edit-btn';
    cancelEditBtn.style.display = 'none';
    announcementForm.appendChild(cancelEditBtn);
    
    cancelEditBtn.addEventListener('click', () => {
        announcementForm.reset();
        delete announcementForm.dataset.editId;
        document.querySelector('#announcementForm button[type="submit"]').textContent = 'Create Announcement';
        cancelEditBtn.style.display = 'none';
    });
    
    // Load existing announcements when the page loads
    loadAnnouncements();

    // Handle form submission
    announcementForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = new FormData(this);
        const announcement = {
            title: formData.get('title'),
            content: formData.get('content'),
            target: formData.get('targetAudience')
        };

        const editId = this.dataset.editId;
        const isEdit = !!editId;

        try {
            const auth = checkAuth();
            if (!auth) return;

            const url = isEdit 
                ? `/api/admin/announcements/${editId}`
                : '/api/admin/announcements';

            console.log(`${isEdit ? 'Updating' : 'Creating'} announcement:`, announcement);
            
            const response = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(announcement)
            });

            console.log('Response status:', response.status);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to create announcement');
            }

            const result = await response.json();
            console.log(`Announcement ${isEdit ? 'updated' : 'created'} successfully:`, result);
            alert(`Announcement ${isEdit ? 'updated' : 'created'} successfully!`);
            
            // Reset form
            announcementForm.reset();
            delete announcementForm.dataset.editId;
            document.querySelector('#announcementForm button[type="submit"]').textContent = 'Create Announcement';
            
            await loadAnnouncements(); // Refresh the announcements list
        } catch (error) {
            console.error(`Error ${isEdit ? 'updating' : 'creating'} announcement:`, error);
            alert(`Failed to ${isEdit ? 'update' : 'create'} announcement: ${error.message}`);
        }
    });

    // Save draft functionality
    document.querySelector('.btn-save-draft').addEventListener('click', function() {
        const formData = new FormData(announcementForm);
        const draft = {
            title: formData.get('title'),
            category: formData.get('category'),
            target: formData.get('targetAudience'),
            content: formData.get('content'),
            status: 'draft'
        };

        // Save to localStorage for now (you can modify this to save to backend)
        const drafts = JSON.parse(localStorage.getItem('announcementDrafts') || '[]');
        drafts.push(draft);
        localStorage.setItem('announcementDrafts', JSON.stringify(drafts));
        alert('Draft saved successfully!');
    });
});

// Function to load existing announcements
async function loadAnnouncements() {
    try {
        // First check authentication
        const auth = checkAuth();
        if (!auth) return;

        const response = await fetch('/api/announcements', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('Load announcements response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch announcements');
        }

        const announcements = await response.json();
        console.log('Announcements loaded:', announcements);
        displayAnnouncements(announcements);
    } catch (error) {
        console.error('Error loading announcements:', error);
        alert('Failed to load announcements: ' + error.message);
    }
}

// Function to display announcements
function displayAnnouncements(announcements) {
    const announcementsList = document.getElementById('announcementsList');
    announcementsList.innerHTML = '';

    if (!announcements || announcements.length === 0) {
        announcementsList.innerHTML = '<p class="no-announcements">No announcements found.</p>';
        return;
    }

    announcements.forEach(announcement => {
        const announcementElement = document.createElement('div');
        announcementElement.className = 'announcement-item';
        
        const date = announcement.createdAt ? new Date(announcement.createdAt).toLocaleDateString() : 'Date not available';
        
        announcementElement.innerHTML = `
            <h3>${announcement.title || 'Untitled Announcement'}</h3>
            <div class="announcement-meta">
                <span class="date">Posted: ${date}</span>
                ${announcement.category ? `<span class="category">Category: ${announcement.category}</span>` : ''}
                ${announcement.target ? `<span class="target">For: ${announcement.target}</span>` : ''}
            </div>
            <div class="announcement-content">
                ${announcement.content || 'No content available'}
            </div>
            <div class="announcement-actions">
                <button class="edit-btn" data-id="${announcement.id}">Edit</button>
                <button class="delete-btn" data-id="${announcement.id}">Delete</button>
            </div>`;

        // Add event listeners for edit and delete buttons
        const editBtn = announcementElement.querySelector('.edit-btn');
        const deleteBtn = announcementElement.querySelector('.delete-btn');

        editBtn.addEventListener('click', () => handleEdit(announcement));
        deleteBtn.addEventListener('click', () => handleDelete(announcement.id));

        announcementsList.appendChild(announcementElement);
    });
}

// Handle editing an announcement
async function handleEdit(announcement) {
    // Populate the form with the announcement data
    document.getElementById('announcementTitle').value = announcement.title || '';
    document.getElementById('announcementContent').value = announcement.content || '';
    document.getElementById('announcementCategory').value = announcement.category || '';
    document.getElementById('announcementTarget').value = announcement.target || '';
    
    // Store the announcement ID for update
    document.getElementById('announcementForm').dataset.editId = announcement.id;
    
    // Update UI to show we're in edit mode
    document.querySelector('#announcementForm button[type="submit"]').textContent = 'Update Announcement';
    document.querySelector('#announcementForm .cancel-edit-btn').style.display = 'inline-block';
    
    // Scroll to the form
    document.getElementById('announcementForm').scrollIntoView({ behavior: 'smooth' });
}

// Handle deleting an announcement
async function handleDelete(announcementId) {
    if (!confirm('Are you sure you want to delete this announcement?')) {
        return;
    }

    try {
        const auth = checkAuth();
        if (!auth) return;

        const response = await fetch(`/api/admin/announcements/${announcementId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('Delete response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete announcement');
        }

        await loadAnnouncements(); // Refresh the list
        alert('Announcement deleted successfully!');
    } catch (error) {
        console.error('Error deleting announcement:', error);
        alert('Failed to delete announcement: ' + error.message);
    }
}
            </p>
            <p class="announcement-content">${announcement.content}</p>
            <div class="announcement-actions">
                <button onclick="editAnnouncement(${announcement.id})">Edit</button>
                <button onclick="deleteAnnouncement(${announcement.id})">Delete</button>
            </div>
        `;
        announcementsList.appendChild(announcementElement);
    });
}

// Function to edit announcement
async function editAnnouncement(id) {
    try {
        const response = await fetch(`/api/announcements/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch announcement');
        }

        const announcement = await response.json();
        
        // Populate form with announcement data
        document.getElementById('title').value = announcement.title;
        document.getElementById('category').value = announcement.category;
        document.getElementById('targetAudience').value = announcement.target;
        document.getElementById('content').value = announcement.content;
        
        // Change form submit behavior to update instead of create
        const form = document.getElementById('announcementForm');
        form.dataset.mode = 'edit';
        form.dataset.editId = id;
        
        // Change button text
        document.querySelector('.btn-publish').textContent = 'Update Announcement';
    } catch (error) {
        console.error('Error editing announcement:', error);
        alert('Failed to edit announcement. Please try again.');
    }
}

// Function to delete announcement
async function deleteAnnouncement(id) {
    if (!confirm('Are you sure you want to delete this announcement?')) {
        return;
    }

    try {
        const response = await fetch(`/api/announcements/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete announcement');
        }

        alert('Announcement deleted successfully!');
        loadAnnouncements(); // Refresh the list
    } catch (error) {
        console.error('Error deleting announcement:', error);
        alert('Failed to delete announcement. Please try again.');
    }
}

// Function to handle logout
function logout() {
    // Clear any stored session data
    localStorage.removeItem('user');
    sessionStorage.clear();
    
    // Redirect to login page
    window.location.href = '/login';
}
