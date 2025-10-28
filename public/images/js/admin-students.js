// Grade level configurations
const gradeLevels = {
    'Preschool': ['Nursery', 'Kindergarten', 'Preparatory'],
    'Elementary': ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'],
    'Junior High School': ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    'Senior High School': ['Grade 11', 'Grade 12']
};

const sections = ['A', 'B', 'C', 'D', 'E'];

function generateStudentNumber() {
    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${year}${random}`;
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    loadStudentStats();
    loadStudents();
    setupEventListeners();
    populateSections();
    setCurrentAcademicYear();
    setupStudentForm();
});

function setupStudentForm() {
    const studentForm = document.getElementById('studentForm');
    if (studentForm) {
        studentForm.addEventListener('submit', handleStudentFormSubmit);
    }

}
function setupEventListeners() {
    // Form submission
    document.getElementById('studentForm').addEventListener('submit', handleStudentSubmit);
    
    // Modal close button
    document.querySelector('.close').addEventListener('click', closeModal);
    
    // Search input
    document.getElementById('searchStudent').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            searchStudents();
        }
    });
}

function setCurrentAcademicYear() {
    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;
    document.getElementById('academicYear').value = `${currentYear}-${nextYear}`;
}

async function loadStudentStats() {
    try {
        const response = await fetch('/api/admin/students/stats');
        const stats = await response.json();
        
        document.getElementById('totalStudents').textContent = stats.total;
        document.getElementById('activeStudents').textContent = stats.active;
        document.getElementById('newEnrollees').textContent = stats.newEnrollees;
    } catch (error) {
        console.error('Error loading student stats:', error);
        showNotification('Failed to load student statistics', 'error');
    }
}

async function loadStudents() {
    try {
        const educationLevel = document.getElementById('educationLevel').value;
        const gradeLevel = document.getElementById('gradeLevel').value;
        const section = document.getElementById('section').value;
        
        let url = '/api/admin/students?';
        if (educationLevel) url += `educationLevel=${educationLevel}&`;
        if (gradeLevel) url += `gradeLevel=${gradeLevel}&`;
        if (section) url += `section=${section}`;
        
        const response = await fetch(url);
        const students = await response.json();
        
        displayStudents(students);
    } catch (error) {
        console.error('Error loading students:', error);
        showNotification('Failed to load students', 'error');
    }
}

function displayStudents(students) {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.studentNumber}</td>
            <td>${student.lastName}, ${student.firstName} ${student.middleName || ''}</td>
            <td>${student.gradeLevel}</td>
            <td>${student.section}</td>
            <td>
                <span class="status-tag status-${student.enrollmentStatus.toLowerCase()}">
                    ${student.enrollmentStatus}
                </span>
            </td>
            <td>
                <button onclick="viewStudent(${student.id})" class="btn-view">
                    <i class="fas fa-eye"></i>
                </button>
                <button onclick="editStudent(${student.id})" class="btn-edit">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function updateGradeLevels() {
    const educationLevel = document.getElementById('educationLevel').value;
    const gradeLevelSelect = document.getElementById('gradeLevel');
    
    gradeLevelSelect.innerHTML = '<option value="">Select Grade Level</option>';
    
    if (educationLevel && gradeLevels[educationLevel]) {
        gradeLevels[educationLevel].forEach(grade => {
            const option = document.createElement('option');
            option.value = grade;
            option.textContent = grade;
            gradeLevelSelect.appendChild(option);
        });
    }
}

function updateModalGradeLevels() {
    const educationLevel = document.getElementById('modalEducationLevel').value;
    const gradeLevelSelect = document.getElementById('modalGradeLevel');
    
    gradeLevelSelect.innerHTML = '<option value="">Select Grade Level</option>';
    
    if (educationLevel && gradeLevels[educationLevel]) {
        gradeLevels[educationLevel].forEach(grade => {
            const option = document.createElement('option');
            option.value = grade;
            option.textContent = grade;
            gradeLevelSelect.appendChild(option);
        });
    }
}

function populateSections() {
    const sectionSelects = document.querySelectorAll('#section, #modalSection');
    
    sectionSelects.forEach(select => {
        select.innerHTML = '<option value="">Select Section</option>';
        sections.forEach(section => {
            const option = document.createElement('option');
            option.value = section;
            option.textContent = section;
            select.appendChild(option);
        });
    });
}

async function handleStudentSubmit(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(e.target);
        const rawData = Object.fromEntries(formData.entries());
        
        // Convert camelCase form field names to snake_case for the API
        const studentData = {
            student_number: generateStudentNumber(),
            first_name: rawData.first_name,
            middle_name: rawData.middle_name,
            last_name: rawData.last_name,
            chinese_name: rawData.chinese_name,
            suffix: rawData.suffix,
            gender: rawData.gender,
            date_of_birth: rawData.date_of_birth,
            place_of_birth: rawData.place_of_birth,
            address: rawData.address,
            contact_number: rawData.contact_number,
            email: rawData.email,
            education_level: rawData.education_level,
            grade_level: rawData.grade_level,
            section: rawData.section,
            academic_year: rawData.academic_year,
            father_name: rawData.father_name,
            father_occupation: rawData.father_occupation,
            father_contact: rawData.father_contact,
            mother_name: rawData.mother_name,
            mother_occupation: rawData.mother_occupation,
            mother_contact: rawData.mother_contact,
            guardian_name: rawData.guardian_name,
            guardian_relationship: rawData.guardian_relationship,
            guardian_contact: rawData.guardian_contact,
            enrollment_status: 'Not Enrolled'
        };
        
        // Add form validation
        const requiredFields = ['firstName', 'lastName', 'gradeLevel', 'section', 'academicYear'];
        for (const field of requiredFields) {
            if (!studentData[field]) {
                throw new Error(`${field} is required`);
            }
        }

        const response = await fetch('/api/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                ...studentData,
                // Add missing required fields with default values
                educationLevel: 'Senior High School',
                gender: 'Male',
                dateOfBirth: new Date().toISOString().split('T')[0],
                placeOfBirth: 'TBD',
                address: 'TBD'
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to create student');
        }
        
        showNotification('Student added successfully');
        closeModal();
        loadStudents();
        loadStudentStats();
    } catch (error) {
        console.error('Error creating student:', error);
        showNotification('Failed to create student', 'error');
    }
}

function showAddStudentModal() {
    document.getElementById('modalTitle').textContent = 'Add New Student';
    document.getElementById('studentForm').reset();
    document.getElementById('studentModal').style.display = 'block';
    setCurrentAcademicYear();
}

async function editStudent(id) {
    try {
        const response = await fetch(`/admin/api/admin/students/${id}`);
        const student = await response.json();
        
        document.getElementById('modalTitle').textContent = 'Edit Student';
        
        // Populate form fields
        Object.keys(student).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = student[key];
            }
        });
        
        // Update grade levels based on education level
        updateModalGradeLevels();
        
        document.getElementById('studentModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading student details:', error);
        showNotification('Failed to load student details', 'error');
    }
}

async function viewStudent(id) {
    // Implement view student details functionality
}

function closeModal() {
    document.getElementById('studentModal').style.display = 'none';
    document.getElementById('studentForm').reset();
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

async function searchStudents() {
    const searchQuery = document.getElementById('searchStudent').value;
    if (!searchQuery.trim()) {
        loadStudents();
        return;
    }
    
    try {
        const response = await fetch(`/admin/api/admin/students/search?query=${searchQuery}`);
        const students = await response.json();
        displayStudents(students);
    } catch (error) {
        console.error('Error searching students:', error);
        showNotification('Failed to search students', 'error');
    }
}
