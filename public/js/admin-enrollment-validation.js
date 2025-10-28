// Form Validation and Enhancement
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('enrollmentForm');
    const allInputs = form.querySelectorAll('input, select, textarea');

    // Sections mapping - keep in sync with admin user sections
    const sectionsMap = {
        'Nursery': ['Siberian'],
        'Grade 1': ['Jose Rizal'],
        'Grade 2': ['Andres Bonifacio'],
        'Grade 3': ['Diego Silang'],
        'Grade 4': ['Vicente Lim'],
        'Grade 5': ['Lapu-Lapu'],
        'Grade 6': ['Juan Luna'],
        'Grade 7': ['Yue Fei'],
        'Grade 8': ['Sun Tzu'],
        'Grade 9': ['Wu Zhao'],
        'Grade 10': ['Confucius'],
        'Grade 11 - GAS': ['Lao Tzu'],
        'Grade 11 - ABM': ['Lao Tzu'],
        'Grade 12 - GAS': ['Lao Tzu'],
        'Grade 12 - ABM': ['Lao Tzu']
    };

    // Populate sections when grade changes
    const gradeSelect = document.getElementById('gradeLevel');
    const sectionSelect = document.getElementById('section');
    function populateSectionsForGrade(grade){
        if (!sectionSelect) return;
        sectionSelect.innerHTML = '<option value="">Select Section</option>';
        const opts = sectionsMap[grade] || [];
        opts.forEach(s => {
            const o = document.createElement('option'); o.value = s; o.textContent = s; sectionSelect.appendChild(o);
        });
    }
    if (gradeSelect){
        gradeSelect.addEventListener('change', (e) => {
            populateSectionsForGrade(e.target.value);
        });
        // populate on load if a value present
        if (gradeSelect.value) populateSectionsForGrade(gradeSelect.value);
    }

    // Validation patterns
    const patterns = {
        name: /^[A-Za-z\s\-']{2,50}$/,
        email: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
        phone: /^(\+63|0)[0-9]{10}$/,
        section: /^[A-Za-z0-9\s\-]{1,20}$/,
    studentNumber: /^\d{4}-\d{4}$/,
    };

    // Error messages
    const errorMessages = {
        firstName: 'Please enter a valid first name (2-50 characters, letters only)',
        lastName: 'Please enter a valid last name (2-50 characters, letters only)',
        birthdate: 'Please enter a valid birthdate',
        grade_level: 'Please enter a grade level',
        home_address: 'Please enter a home address',
        age: 'Please enter a valid age',
        email: 'Please enter a valid email address',
        emergencyContactNumber: 'Please enter a valid phone number (e.g., +639123456789 or 09123456789)',
        section: 'Please enter a valid section name (letters, numbers, spaces, and hyphens only)',
        required: 'This field is required',
    studentNumber: 'Please enter a valid student number (e.g., 2025-0077)',
    };

    // Add validation class to form groups
    function addValidationClass(input, isValid) {
        const formGroup = input && input.closest ? input.closest('.form-group') : null;
        if (!formGroup) return; // some inputs may not live inside a .form-group (hidden helpers)
        formGroup.classList.remove('error', 'success');
        formGroup.classList.add(isValid ? 'success' : 'error');
    }

    // Show error message
    function showError(input, message) {
        const formGroup = input && input.closest ? input.closest('.form-group') : null;
        // If no formGroup, fall back to a console warning and do not attempt DOM changes
        if (!formGroup) {
            console.warn('Validation error (no .form-group):', message, input);
            return;
        }
        let errorDiv = formGroup.querySelector('.error-message');
        
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            formGroup.appendChild(errorDiv);
        }
        
        errorDiv.textContent = message;
        addValidationClass(input, false);
    }

    // Remove error message
    function removeError(input) {
        const formGroup = input && input.closest ? input.closest('.form-group') : null;
        if (!formGroup) return;
        const errorDiv = formGroup.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.remove();
        }
        addValidationClass(input, true);
    }

    // Validate individual input
    function validateInput(input) {
        if (input.required && !input.value.trim()) {
            showError(input, errorMessages.required);
            return false;
        }

        if (input.value.trim()) {
            switch (input.id) {
                case 'studentNumber':
                    if (!patterns.studentNumber.test(input.value.trim())) {
                        showError(input, errorMessages.studentNumber);
                        return false;
                    }
                    break;
                case 'firstName':
                case 'lastName':
                    if (!patterns.name.test(input.value.trim())) {
                        showError(input, errorMessages[input.id]);
                        return false;
                    }
                    break;
                case 'dateOfBirth':
                    // basic check: not empty (handled earlier) and not in the future
                    const bd = new Date(input.value);
                    const now = new Date();
                    if (isNaN(bd.getTime())) {
                        showError(input, errorMessages.birthdate);
                        return false;
                    }
                    if (bd > now) {
                        showError(input, 'Birthdate cannot be in the future');
                        return false;
                    }
                    break;
                case 'gradeLevel':
                    if (input.required && !input.value.trim()) {
                        showError(input, 'Please select a grade level');
                        return false;
                    }
                    break;
                case 'home_address':
                    if (input.required && input.value.trim().length < 3) {
                        showError(input, errorMessages.home_address);
                        return false;
                    }
                    break;
                case 'age':
                    const ageVal = parseInt(input.value, 10);
                    if (isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
                        showError(input, errorMessages.age);
                        return false;
                    }
                    break;
                case 'email':
                    if (input.value && !patterns.email.test(input.value.trim())) {
                        showError(input, errorMessages.email);
                        return false;
                    }
                    break;
                case 'emergencyContactNumber':
                    if (!patterns.phone.test(input.value.trim())) {
                        showError(input, errorMessages.emergencyContactNumber);
                        return false;
                    }
                    break;
                case 'section':
                    // section is now a select; ensure a value is chosen
                    if (input.tagName === 'SELECT') {
                        if (input.required && !input.value.trim()) {
                            showError(input, errorMessages.section);
                            return false;
                        }
                    } else {
                        if (!patterns.section.test(input.value.trim())) {
                            showError(input, errorMessages.section);
                            return false;
                        }
                    }
                    break;
            }
        }

        removeError(input);
        return true;
    }

    // Add validation events to all inputs
    allInputs.forEach(input => {
        input.addEventListener('blur', () => validateInput(input));
        input.addEventListener('input', () => {
            if (input.closest('.form-group').classList.contains('error')) {
                validateInput(input);
            }
        });
    });

    // Form submission handler
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        let isValid = true;

        // Validate all inputs
        allInputs.forEach(input => {
            if (!validateInput(input)) {
                isValid = false;
            }
        });

        if (!isValid) {
            // Scroll to first error
            const firstError = form.querySelector('.form-group.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Combine Chinese name fields into hidden combined field before submit
        try{
            const cLast = document.getElementById('chineseLastName');
            const cFirst = document.getElementById('chineseFirstName');
            const cMiddle = document.getElementById('chineseMiddleName');
            const combined = [ (cFirst && cFirst.value||'').trim(), (cMiddle && cMiddle.value||'').trim(), (cLast && cLast.value||'').trim()].filter(Boolean).join(' ');
            const hidden = document.getElementById('chineseName');
            if(hidden) hidden.value = combined;
        }catch(e){ /* ignore */ }

        // Prepare form data (ensure field names match backend expectations)
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/admin/enrollment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                // Show success message and redirect
                alert('Student enrolled successfully!');
                window.location.href = '/admin/students';
            } else {
                // Try to parse and display server-provided error info
                let errorText = 'Error enrolling student. Please try again.';
                try {
                    const errorData = await response.json();
                    console.error('Enrollment error response:', errorData);
                    if (errorData) {
                        if (errorData.details && Array.isArray(errorData.details) && errorData.details.length > 0) {
                            errorText = errorData.details[0];
                        } else if (errorData.message) errorText = errorData.message;
                        else if (errorData.error) errorText = errorData.error;
                        else if (errorData.details) {
                            if (Array.isArray(errorData.details)) errorText = errorData.details.join('; ');
                            else errorText = typeof errorData.details === 'string' ? errorData.details : JSON.stringify(errorData.details);
                        }
                    }
                } catch (parseErr) {
                    console.error('Failed to parse error response JSON', parseErr);
                }
                alert(errorText);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while enrolling the student. Please try again.');
        }
    });

    // Clear form handler
    form.querySelector('button[type="reset"]').addEventListener('click', () => {
        // Remove all error and success classes
        form.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error', 'success');
            const errorDiv = group.querySelector('.error-message');
            if (errorDiv) {
                errorDiv.remove();
            }
        });
    });
});