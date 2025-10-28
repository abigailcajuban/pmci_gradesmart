document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('announcementForm');
    const list = document.getElementById('announcementsList');
    const saveDraftBtn = document.querySelector('.btn-save-draft');

    if (!form || !list) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const payload = {
            title: formData.get('title') || form.title.value,
            content: formData.get('content') || form.content.value,
            category: formData.get('category') || form.category?.value || '',
            target: formData.get('targetAudience') || form.targetAudience?.value || 'all'
        };

        const editId = form.dataset.editId;
        const method = editId ? 'PUT' : 'POST';
        const url = editId ? `/api/announcements/${editId}` : '/api/announcements';

        try {
            const resp = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                credentials: 'include'
            });

            if (!resp.ok) {
                const err = await resp.json().catch(() => ({}));
                throw new Error(err.error || 'Failed to save announcement');
            }

            await loadAnnouncements();
            form.reset();
            delete form.dataset.editId;
            document.querySelector('#announcementForm button[type="submit"]').textContent = 'Publish Announcement';
            alert(editId ? 'Announcement updated' : 'Announcement created');
        } catch (err) {
            console.error('Announcement save error', err);
            alert('Error saving announcement: ' + err.message);
        }
    });

    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', () => {
            const fd = new FormData(form);
            const draft = {
                title: fd.get('title'),
                category: fd.get('category'),
                target: fd.get('targetAudience'),
                content: fd.get('content'),
                status: 'draft',
                savedAt: new Date().toISOString()
            };
            const drafts = JSON.parse(localStorage.getItem('announcementDrafts') || '[]');
            drafts.push(draft);
            localStorage.setItem('announcementDrafts', JSON.stringify(drafts));
            alert('Draft saved locally');
        });
    }

    // Delegate edit/delete from list
    list.addEventListener('click', (e) => {
        const edit = e.target.closest('.btn-edit');
        const del = e.target.closest('.btn-delete');
        if (edit) return startEdit(edit.dataset.id);
        if (del) return doDelete(del.dataset.id);
    });

    async function startEdit(id) {
        try {
            const resp = await fetch(`/admin/api/announcements/${id}`, { credentials: 'include' });
            if (!resp.ok) throw new Error('Failed to load announcement');
            const ann = await resp.json();
            form.dataset.editId = ann.id;
            form.querySelector('[name="title"]').value = ann.title || '';
            form.querySelector('[name="content"]').value = ann.content || '';
            const cat = form.querySelector('[name="category"]'); if (cat) cat.value = ann.category || '';
            const tgt = form.querySelector('[name="targetAudience"]'); if (tgt) tgt.value = ann.target || 'all';
            document.querySelector('#announcementForm button[type="submit"]').textContent = 'Update Announcement';
            window.scrollTo({ top: form.offsetTop - 20, behavior: 'smooth' });
        } catch (err) {
            console.error(err);
            alert('Could not load announcement for editing');
        }
    }

    async function doDelete(id) {
        if (!confirm('Delete announcement?')) return;
        try {
            const resp = await fetch(`/admin/api/announcements/${id}`, { method: 'DELETE', credentials: 'include' });
            if (!resp.ok) throw new Error('Failed to delete');
            await loadAnnouncements();
            alert('Announcement deleted');
        } catch (err) {
            console.error(err);
            alert('Failed to delete announcement');
        }
    }

    window.loadAnnouncements = loadAnnouncements;

    async function loadAnnouncements() {
        try {
            const resp = await fetch('/api/announcements', { credentials: 'include' });
            if (!resp.ok) throw new Error('Failed to fetch announcements');
            const items = await resp.json();
            renderList(items || []);
        } catch (err) {
            console.error('Load announcements error', err);
            list.innerHTML = '<p class="no-announcements">Failed to load announcements</p>';
        }
    }

    function renderList(items) {
        list.innerHTML = '';
        if (!items.length) {
            list.innerHTML = '<p class="no-announcements">No announcements</p>';
            return;
        }

        items.forEach(item => {
            const d = document.createElement('div');
            d.className = 'announcement-item';
            const date = item.createdAt ? new Date(item.createdAt).toLocaleString() : '';
            d.innerHTML = `
                <h3>${escapeHtml(item.title || '')}</h3>
                <div class="meta">${escapeHtml(item.category || '')} • ${escapeHtml(item.target || '')} • ${escapeHtml(date)}</div>
                <div class="content">${escapeHtml(item.content || '')}</div>
                <div class="actions">
                    <button class="btn-edit" data-id="${item.id}">Edit</button>
                    <button class="btn-delete" data-id="${item.id}">Delete</button>
                </div>
            `;
            list.appendChild(d);
        });
    }

    function escapeHtml(s){ return String(s).replace(/[&<>\"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":"&#39;" })[c]); }

    // initial load
    loadAnnouncements();
});
