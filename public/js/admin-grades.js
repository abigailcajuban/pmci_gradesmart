// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Filter functionality
    const filterSelects = document.querySelectorAll('.filter-select');
    filterSelects.forEach(select => {
        select.addEventListener('change', updateTable);
    });

    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    searchInput.addEventListener('input', debounce(handleSearch, 300));

    // Export button
    const exportBtn = document.querySelector('.export-btn');
    exportBtn.addEventListener('click', exportData);

    // Action buttons
    document.addEventListener('click', (e) => {
        if (e.target.closest('.grade-action-btn.view')) {
            handleViewDetails(e);
        } else if (e.target.closest('.grade-action-btn.edit')) {
            handleEditGrade(e);
        }
    });

    // Chart period select
    const chartSelect = document.querySelector('.chart-select');
    chartSelect.addEventListener('change', updateCharts);
});

// Debounce function for search
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// Handle search input
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('.grade-table tbody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Update table based on filters
function updateTable() {
    const gradeLevel = document.querySelector('select[value=""]').value;
    const section = document.querySelector('select[value="section"]').value;
    const subject = document.querySelector('select[value="subject"]').value;

    // In a real application, you would make an API call here
    // For now, we'll just log the filter values
    console.log('Filters:', { gradeLevel, section, subject });
}

// Export data functionality
function exportData() {
    // Get table data
    const table = document.querySelector('.grade-table');
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    
    const data = rows.map(row => {
        const cells = Array.from(row.cells);
        return {
            studentId: cells[0].textContent,
            name: cells[1].textContent,
            level: cells[2].textContent,
            section: cells[3].textContent,
            subject: cells[4].textContent,
            grade: cells[5].textContent,
            status: cells[6].textContent
        };
    });

    // Convert to CSV
    const csvContent = convertToCSV(data);
    
    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'grades_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Convert data to CSV format
function convertToCSV(data) {
    const headers = Object.keys(data[0]);
    const csvRows = [
        headers.join(','),
        ...data.map(row => headers.map(header => row[header]).join(','))
    ];
    return csvRows.join('\n');
}

// Handle viewing student details
function handleViewDetails(e) {
    const row = e.target.closest('tr');
    const studentId = row.cells[0].textContent;
    const studentName = row.cells[1].textContent;
    
    // In a real application, you would fetch detailed data and show in a modal
    console.log('Viewing details for:', studentId, studentName);
}

// Handle editing grades
function handleEditGrade(e) {
    const row = e.target.closest('tr');
    const studentId = row.cells[0].textContent;
    const currentGrade = row.cells[5].textContent;
    
    // In a real application, you would show an edit modal
    console.log('Editing grade for:', studentId, currentGrade);
}

// Update charts based on selected period
function updateCharts() {
    const period = document.querySelector('.chart-select').value;
    
    // In a real application, you would fetch new data and update the charts
    console.log('Updating charts for period:', period);
}

// Format grade value with appropriate styling
function formatGradeValue(grade) {
    const numGrade = parseInt(grade);
    let className = 'grade-value ';
    
    if (numGrade >= 85) {
        className += 'high';
    } else if (numGrade >= 75) {
        className += 'medium';
    } else {
        className += 'low';
    }

    return `<span class="${className}">${grade}</span>`;
}

// Format status badge
function formatStatusBadge(status) {
    return `<span class="grade-status status-${status.toLowerCase()}">${status}</span>`;
}

// Helper function to calculate grade statistics
function calculateGradeStats(grades) {
    const numGrades = grades.map(g => parseInt(g));
    return {
        average: numGrades.reduce((a, b) => a + b, 0) / numGrades.length,
        passing: numGrades.filter(g => g >= 75).length / numGrades.length * 100,
        highest: Math.max(...numGrades),
        lowest: Math.min(...numGrades)
    };
}
