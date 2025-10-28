(function () {
  async function uploadPdf(file) {
    const form = new FormData();
    form.append('pdfFile', file);

    const res = await fetch('/admin/enrollment/import', {
      method: 'POST',
      body: form,
      credentials: 'same-origin'
    });

    if (!res.ok) {
      if (res.status === 401) throw new Error('Not authenticated. Please log in as admin.');
      if (res.status === 404) throw new Error('Import endpoint not found (404)');
      const text = await res.text().catch(() => '');
      let errObj = { error: 'Upload failed' };
      try { errObj = await res.json(); } catch (e) { /* ignore */ }
      const message = errObj.error || errObj.message || 'Upload failed';
      const display = `Import failed: ${res.status} ${res.statusText} - ${message}`;
      throw new Error(display);
    }

    return res.json();
  }

  function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (!el || value === null || value === undefined) return;
    el.value = value;
  }

  async function handleImport() {
    const input = document.getElementById('pdfFileInput');
    const status = document.getElementById('pdfImportStatus');
    if (!input || input.files.length === 0) {
      status.textContent = 'Please select a PDF file first.';
      return;
    }
    const file = input.files[0];
    status.textContent = 'Uploading and parsing PDF...';
    try {
      const result = await uploadPdf(file);

      if (result.type === 'masterlist' && Array.isArray(result.students)) {
        // build a selection UI
        const selId = 'pdfStudentSelect';
        let sel = document.getElementById(selId);
        if (!sel) {
          sel = document.createElement('select');
          sel.id = selId;
          sel.style.display = 'block';
          sel.style.marginTop = '10px';
          const importBtn = document.createElement('button');
          importBtn.textContent = 'Import selected student';
          importBtn.className = 'btn btn-primary';
          importBtn.style.marginLeft = '10px';
          importBtn.type = 'button';
          importBtn.addEventListener('click', () => {
            const v = sel.value;
            const item = result.students.find(s => s.studentNumber + ' - ' + s.rawName === v);
            if (item) {
              setInputValue('firstName', item.firstName || '');
              setInputValue('middleName', item.middleName || '');
              setInputValue('lastName', item.lastName || '');
              // If you want student_number field, set it on a hidden input
              let sn = document.getElementById('studentNumber');
              if (!sn) {
                sn = document.createElement('input');
                sn.type = 'hidden';
                sn.id = 'studentNumber';
                sn.name = 'studentNumber';
                document.getElementById('enrollmentForm').appendChild(sn);
              }
              sn.value = item.studentNumber;
              // set education/grade/section if present
              if (item.educationLevel) {
                // set the matching educationLevel radio
                const radios = document.querySelectorAll('input[name="educationLevel"]');
                if (radios && radios.length) {
                  radios.forEach(r => { r.checked = (r.value === item.educationLevel); });
                  // dispatch change
                  radios[0].dispatchEvent(new Event('change'));
                }
              }
              if (item.gradeLevel) {
                // Wait a tick for grade options to populate
                setTimeout(() => {
                  const gl = document.getElementById('gradeLevel');
                  if (gl) gl.value = item.gradeLevel;
                }, 150);
              }
              if (item.section) {
                const sec = document.getElementById('section');
                if (sec) sec.value = item.section;
              }
              status.textContent = 'Selected student imported into the form. Review and submit.';
            }
          });
          const container = document.querySelector('.import-section');
          container.appendChild(sel);
          container.appendChild(importBtn);
        }
        sel.innerHTML = '';
        result.students.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.studentNumber + ' - ' + s.rawName;
          opt.textContent = s.studentNumber + ' — ' + s.rawName;
          sel.appendChild(opt);
        });
        status.textContent = 'Masterlist parsed. Please select a student to import.';
        return;
      }

      const parsed = (result.parsed || {});

      // Fill form fields
      setInputValue('firstName', parsed.firstName);
      setInputValue('middleName', parsed.middleName);
      setInputValue('lastName', parsed.lastName);
      setInputValue('suffix', parsed.suffix);
      setInputValue('chineseName', parsed.chineseName);
      setInputValue('gender', parsed.gender);
      // Try to format date if possible
      if (parsed.dateOfBirth) {
        try {
          const d = new Date(parsed.dateOfBirth);
          if (!isNaN(d)) {
            setInputValue('dateOfBirth', d.toISOString().slice(0, 10));
          } else {
            setInputValue('dateOfBirth', parsed.dateOfBirth);
          }
        } catch (e) {
          setInputValue('dateOfBirth', parsed.dateOfBirth);
        }
      }
      setInputValue('placeOfBirth', parsed.placeOfBirth);
      setInputValue('educationLevel', parsed.educationLevel);

      // Trigger change to populate grade options then set grade
      const educationEl = document.getElementById('educationLevel');
      if (parsed.educationLevel) {
        const radios = document.querySelectorAll('input[name="educationLevel"]');
        if (radios && radios.length) {
          radios.forEach(r => { r.checked = (r.value === parsed.educationLevel); });
          radios[0].dispatchEvent(new Event('change'));
        }
      }

      setInputValue('gradeLevel', parsed.gradeLevel);
      setInputValue('section', parsed.section);
      setInputValue('academicYear', parsed.academicYear);
  setInputValue('email', parsed.email);
      setInputValue('remarks', parsed.remarks);

      status.textContent = 'PDF parsed and form autofilled. Please review and submit.';
    } catch (err) {
      console.error('Import failed', err);
      status.textContent = 'Import failed: ' + (err.message || err);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('pdfImportBtn');
    if (btn) btn.addEventListener('click', (e) => { e.preventDefault(); handleImport(); });
  });
})();
