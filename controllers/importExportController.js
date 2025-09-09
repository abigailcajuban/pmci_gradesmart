const ExcelJS = require('exceljs');
const Student = require('../models/Student');
const { Op } = require('sequelize');

// Helper function to style header cells
const styleHeaderCell = (cell) => {
    cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF016815' }
    };
    cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
        size: 12
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
};

// Create Excel template for student import
exports.downloadTemplate = async (req, res) => {
    try {
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'PMCI GradeSmart';
        workbook.created = new Date();
        
        // Create template worksheet
        const worksheet = workbook.addWorksheet('Students');

        // Add headers
        const headers = [
            { header: 'Student Number*', key: 'studentNumber', width: 15 },
            { header: 'First Name*', key: 'firstName', width: 15 },
            { header: 'Middle Name', key: 'middleName', width: 15 },
            { header: 'Last Name*', key: 'lastName', width: 15 },
            { header: 'Grade Level*', key: 'gradeLevel', width: 15 },
            { header: 'Section*', key: 'section', width: 15 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Contact Number', key: 'contactNumber', width: 15 },
            { header: 'Guardian Name', key: 'guardianName', width: 20 },
            { header: 'Guardian Contact', key: 'guardianContact', width: 15 },
            { header: 'Address', key: 'address', width: 30 },
            { header: 'Birth Date (YYYY-MM-DD)', key: 'birthDate', width: 20 },
            { header: 'Gender (M/F)', key: 'gender', width: 12 }
        ];

        worksheet.columns = headers;
        worksheet.getRow(1).eachCell(styleHeaderCell);

        // Add validation data
        const validationSheet = workbook.addWorksheet('Validation');
        
        // Add grade levels
        const gradeLevels = [
            'Nursery', 'Kindergarten', 'Preparatory',
            'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6',
            'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10',
            'Grade 11', 'Grade 12'
        ];

        validationSheet.getColumn('A').values = ['Grade Levels', ...gradeLevels];
        validationSheet.getColumn('A').width = 15;

        // Add sections
        const sections = ['A', 'B', 'C', 'D', 'E'];
        validationSheet.getColumn('B').values = ['Sections', ...sections];
        validationSheet.getColumn('B').width = 10;

        // Add data validation
        worksheet.dataValidations.add('E2:E1000', {
            type: 'list',
            allowBlank: false,
            formulae: [`Validation!$A$2:$A$${gradeLevels.length + 1}`]
        });

        worksheet.dataValidations.add('F2:F1000', {
            type: 'list',
            allowBlank: false,
            formulae: [`Validation!$B$2:$B$${sections.length + 1}`]
        });

        // Set gender validation
        worksheet.dataValidations.add('M2:M1000', {
            type: 'list',
            allowBlank: true,
            formulae: ['"M,F"']
        });

        // Add instructions worksheet
        const instructionsSheet = workbook.addWorksheet('Instructions');
        const instructions = [
            ['Instructions for filling out the template:'],
            [''],
            ['1. Fields marked with * are required'],
            ['2. First Name, Last Name, and LRN are mandatory'],
            ['3. Grade Level must be selected from the dropdown list'],
            ['4. Section must be selected from the dropdown list'],
            ['5. Date of Birth should be in YYYY-MM-DD format'],
            ['6. Gender should be either M or F'],
            ['7. Email addresses should be valid'],
            ['8. Contact numbers should be numeric'],
            [''],
            ['Notes:'],
            ['- Do not modify the structure of the template'],
            ['- Make sure LRN numbers are unique'],
            ['- You can copy and paste data from another source'],
            ['- Save the file in .xlsx format before uploading']
        ];

        instructionsSheet.addRows(instructions);
        instructionsSheet.getColumn('A').width = 60;
        
        // Style the header
        instructionsSheet.getCell('A1').font = { bold: true, size: 12 };
        instructionsSheet.getCell('A12').font = { bold: true, size: 12 };

        // Generate and send the file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=Student_Import_Template.xlsx');
        await workbook.xlsx.write(res);
    } catch (error) {
        console.error('Template download error:', error);
        res.status(500).json({ message: 'Failed to generate template' });
    }
};

// Handle student data import
exports.importStudents = async (req, res) => {
    try {
        if (!req.files || !req.files.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const updateExisting = req.body.updateExisting === 'true';
        const skipErrors = req.body.skipErrors === 'true';

        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(req.files.file.data);
        
        const worksheet = workbook.getWorksheet('Students');
        if (!worksheet) {
            return res.status(400).json({ message: 'Invalid template format: Missing Students worksheet' });
        }

        const headers = worksheet.getRow(1).values;
        const students = [];

        const errors = [];
        const imported = [];
        const studentRows = [];

        // Skip header row and process each row
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // Skip header row

            const student = {
                studentNumber: row.getCell(1).value,
                firstName: row.getCell(2).value,
                middleName: row.getCell(3).value,
                lastName: row.getCell(4).value,
                gradeLevel: row.getCell(5).value,
                section: row.getCell(6).value,
                email: row.getCell(7).value,
                contactNumber: row.getCell(8).value,
                guardianName: row.getCell(9).value,
                guardianContact: row.getCell(10).value,
                address: row.getCell(11).value,
                birthDate: row.getCell(12).value,
                gender: row.getCell(13).value
            };

            // Clean up empty values
            Object.keys(student).forEach(key => {
                if (student[key] === null || student[key] === undefined) {
                    student[key] = '';
                }
            });

            studentRows.push({ student, rowNumber });
        });

        // Process each student
        for (const { student, rowNumber } of studentRows) {
            try {
                // Validate required fields
                if (!student.studentNumber || !student.firstName || !student.lastName) {
                    throw new Error('Missing required fields (Student Number, First Name, or Last Name)');
                }

                // Validate date format if provided
                if (student.birthDate && !(student.birthDate instanceof Date) && isNaN(new Date(student.birthDate))) {
                    throw new Error('Invalid birth date format. Use YYYY-MM-DD');
                }

                // Check if student exists
                const existingStudent = await Student.findOne({
                    where: { studentNumber: student.studentNumber }
                });

                if (existingStudent) {
                    if (!updateExisting) {
                        throw new Error(`Student with Student Number ${student.studentNumber} already exists`);
                    }
                    
                    // Update existing student
                    await existingStudent.update(student);
                    imported.push({ row: rowNumber, action: 'updated', lrn: student.lrn });
                } else {
                    // Create new student
                    await Student.create(student);
                    imported.push({ row: rowNumber, action: 'created', lrn: student.lrn });
                }
            } catch (error) {
                errors.push({
                    row: rowNumber,
                    lrn: student.lrn,
                    error: error.message
                });

                if (!skipErrors) {
                    return res.status(400).json({
                        message: 'Import failed',
                        errors
                    });
                }
            }
        }

        res.json({
            message: 'Import completed',
            imported: imported.length,
            updated: imported.filter(i => i.action === 'updated').length,
            created: imported.filter(i => i.action === 'created').length,
            errors: errors.length ? errors : undefined
        });
    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({ message: 'Import failed', error: error.message });
    }
};

// Handle student data export
exports.exportStudents = async (req, res) => {
    try {
        const students = await Student.findAll({
            order: [['gradeLevel', 'ASC'], ['section', 'ASC'], ['lastName', 'ASC']]
        });

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'PMCI GradeSmart';
        workbook.created = new Date();
        
        const worksheet = workbook.addWorksheet('Students');

        // Define columns
        worksheet.columns = [
            { header: 'First Name', key: 'firstName', width: 15 },
            { header: 'Middle Name', key: 'middleName', width: 15 },
            { header: 'Last Name', key: 'lastName', width: 15 },
            { header: 'LRN', key: 'lrn', width: 15 },
            { header: 'Grade Level', key: 'gradeLevel', width: 15 },
            { header: 'Section', key: 'section', width: 15 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Contact Number', key: 'contactNumber', width: 15 },
            { header: 'Guardian Name', key: 'guardianName', width: 20 },
            { header: 'Guardian Contact', key: 'guardianContact', width: 15 },
            { header: 'Address', key: 'address', width: 30 },
            { header: 'Date of Birth', key: 'dateOfBirth', width: 15 },
            { header: 'Gender', key: 'gender', width: 10 }
        ];

        // Style header row
        worksheet.getRow(1).eachCell(styleHeaderCell);

        // Add student data
        const rows = students.map(student => ({
            studentNumber: student.studentNumber || '',
            firstName: student.firstName || '',
            middleName: student.middleName || '',
            lastName: student.lastName || '',
            gradeLevel: student.gradeLevel || '',
            section: student.section || '',
            email: student.email || '',
            contactNumber: student.contactNumber || '',
            guardianName: student.guardianName || '',
            guardianContact: student.guardianContact || '',
            address: student.address || '',
            birthDate: student.birthDate ? new Date(student.birthDate) : '',
            gender: student.gender || ''
        }));

        worksheet.addRows(rows);

        // Style date column
        const dateColumn = worksheet.getColumn('dateOfBirth');
        dateColumn.numFmt = 'YYYY-MM-DD';

        // Generate and send the file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=Students_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
        await workbook.xlsx.write(res);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ message: 'Export failed', error: error.message });
    }
};
