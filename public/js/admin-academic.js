// Load stats and data for the Academic Management page
async function loadDepartmentStats() {
    try {
        const response = await fetch('/admin/api/academic/department-stats', { headers: { 'Authorization': `Bearer ${getToken()}` } });
        const stats = await response.json();
        // Update department stats in the table
        const tbody = document.querySelector('.departments-table tbody');
        tbody.innerHTML = stats.departments.map(dept => `
            <tr>
                <td>${dept.name}</td>
                <td>${dept.departmentHead}</td>
                <td>${dept.totalCourses}</td>
                <td>${dept.totalStudents}</td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn edit" title="Edit" onclick="editDepartment(${dept.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn" title="View Details" onclick="viewDepartment(${dept.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn delete" title="Delete" onclick="deleteDepartment(${dept.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading department stats:', error);
        showNotification('Failed to load department statistics', 'error');
    }
}

async function loadCourseStats() {
    try {
        const response = await fetch('/admin/api/academic/course-stats', { headers: { 'Authorization': `Bearer ${getToken()}` } });
        const stats = await response.json();
        // Update course cards
        const courseContainer = document.querySelector('.course-grid');
        courseContainer.innerHTML = stats.courses.map(course => `
            <div class="course-card">
                <div class="course-header">
                    <h3>${course.name}</h3>
                    <div class="course-actions">
                        <button class="action-btn edit" onclick="editCourse(${course.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="deleteCourse(${course.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="course-details">
                    <div class="course-info">
                        <i class="fas fa-users"></i>
                        <span>${course.enrolledStudents} Students Enrolled</span>
                    </div>
                    <div class="course-info">
                        <i class="fas fa-clock"></i>
                        <span>${course.units} Units</span>
                    </div>
                    <div class="course-info">
                        <i class="fas fa-chalkboard-teacher"></i>
                        <span>${course.instructor}</span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading course stats:', error);
        showNotification('Failed to load course statistics', 'error');
    }
}

async function loadAcademicCalendar() {
    try {
        const response = await fetch('/admin/api/academic/calendar', { headers: { 'Authorization': `Bearer ${getToken()}` } });
        const events = await response.json();
        // Update calendar events
        // Implementation will depend on your calendar library/component
    } catch (error) {
        console.error('Error loading academic calendar:', error);
        showNotification('Failed to load academic calendar', 'error');
    }
}

function showNotification(message, type = 'success') {
    // Implement notification display
}

function getToken() {
    return localStorage.getItem('token') || '';
}

// Initialize page
async function loadEnrollmentStats() {
    try {
        const response = await fetch('/admin/api/enrollment-stats', { headers: { 'Authorization': `Bearer ${getToken()}` } });
        const data = await response.json();
        
        const container = document.querySelector('.education-levels');
        container.innerHTML = Object.entries(data.enrollmentByLevel)
            .map(([level, stats]) => {
                const total = data.totals[level];
                return `
                    <div class="education-level">
                        <div class="education-level-header">
                            <h3 class="education-level-title">${level}</h3>
                            <div class="education-level-summary">
                                Total: ${total.totalStudents} students 
                                (<i class="fas fa-male"></i> ${total.maleStudents} 
                                <i class="fas fa-female"></i> ${total.femaleStudents})
                                • ${total.sections} sections
                            </div>
                        </div>
                        <div class="grade-sections">
                            ${stats.map(gradeSection => `
                                <div class="grade-section-card">
                                    <div class="grade-section-header">
                                        ${gradeSection.gradeLevel} - Section ${gradeSection.section}
                                    </div>
                                    <div class="grade-section-stats">
                                        <div class="stat-item">
                                            <span class="stat-label">Total:</span>
                                            <span class="stat-value">${gradeSection.totalStudents}</span>
                                        </div>
                                        <div class="stat-item">
                                            <span class="male-icon"><i class="fas fa-male"></i></span>
                                            <span class="stat-value">${gradeSection.maleStudents}</span>
                                        </div>
                                        <div class="stat-item">
                                            <span class="female-icon"><i class="fas fa-female"></i></span>
                                            <span class="stat-value">${gradeSection.femaleStudents}</span>
                                        </div>
                                    </div>
                                    <div class="teacher-info">
                                        <i class="fas fa-chalkboard-teacher"></i>
                                        ${gradeSection.teacher 
                                            ? `<span class="teacher-name">${gradeSection.teacher.name}</span>
                                               ${gradeSection.teacher.specialization 
                                                   ? `<span class="teacher-specialization">${gradeSection.teacher.specialization}</span>`
                                                   : ''}`
                                            : '<span class="no-teacher">No teacher assigned</span>'
                                        }
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }).join('');
    } catch (error) {
        console.error('Error loading enrollment stats:', error);
        showNotification('Failed to load enrollment statistics', 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadEnrollmentStats();
    loadDepartmentStats();
    loadCourseStats();
    loadAcademicCalendar();
});