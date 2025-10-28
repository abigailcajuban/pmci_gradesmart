(function(){
  // Admin requests page client logic: fetch stats and populate table
  async function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  function escapeHtml(s){ if(!s) return ''; return s.replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[m]); }
  function formatDate(d){ try{ return new Date(d).toLocaleString(); }catch{return d;} }

  async function loadStats(){
    try{
      const headers = await getAuthHeaders();
      const res = await fetch('/admin/api/admin/requests-stats', { headers });
      if(!res.ok) { console.warn('requests-stats fetch failed', res.status); return; }
      const s = await res.json();
      const pendingEl = document.getElementById('pending-requests');
      const procEl = document.getElementById('processing-requests');
      const compEl = document.getElementById('completed-today');
      if(pendingEl) pendingEl.textContent = s.pending ?? '0';
      if(procEl) procEl.textContent = s.processing ?? '0';
      if(compEl) compEl.textContent = s.completedToday ?? '0';
    }catch(err){ console.error('Failed to load request stats', err); }
  }

  async function loadRequests(status){
    try{
      const headers = await getAuthHeaders();
      const params = new URLSearchParams();
      if(status && status !== 'all') params.set('status', status);
      params.set('limit','100');
      const res = await fetch('/admin/api/admin/requests?' + params.toString(), { headers });
      if(!res.ok){ console.warn('requests list fetch failed', res.status); return; }
      const rows = await res.json();
      const tbody = document.getElementById('requestsTableBody');
      if(!tbody) return;
      tbody.innerHTML = '';
      rows.forEach(r => {
        const tr = document.createElement('tr');
        const idCell = `<td>#REQ-${escapeHtml(String(r.id))}</td>`;
        const typeCell = `<td>${escapeHtml(r.request_type || '')}</td>`;
        const requesterCell = `<td>${escapeHtml(r.requester || '')}</td>`;
        const dateCell = `<td>${formatDate(r.createdAt)}</td>`;
        const statusCell = `<td><span class="request-status ${escapeHtml(r.status || '')}">${escapeHtml((r.status||'').charAt(0).toUpperCase() + (r.status||'').slice(1))}</span></td>`;
        const priorityCell = `<td><span class="priority">—</span></td>`; // priority not available in model; leave placeholder
        const actionsCell = `
          <td>
            <div class="request-actions">
              <button class="action-btn view" data-id="${escapeHtml(String(r.id))}" title="View Details"><i class="fas fa-eye"></i></button>
              <button class="action-btn approve" data-id="${escapeHtml(String(r.id))}" title="Approve"><i class="fas fa-check"></i></button>
              <button class="action-btn reject" data-id="${escapeHtml(String(r.id))}" title="Reject"><i class="fas fa-times"></i></button>
            </div>
          </td>`;

        tr.innerHTML = idCell + typeCell + requesterCell + dateCell + statusCell + priorityCell + actionsCell;
        tbody.appendChild(tr);
      });

      // Attach basic click handlers for view/approve/reject (implementations can call APIs)
      tbody.querySelectorAll('.action-btn.view').forEach(btn => btn.addEventListener('click', (e)=>{
        const id = e.currentTarget.dataset.id;
        window.location.href = `/admin/requests/${id}`; // assume route exists
      }));

      tbody.querySelectorAll('.action-btn.approve').forEach(btn => btn.addEventListener('click', async (e)=>{
        const id = e.currentTarget.dataset.id;
        if(!confirm('Approve request #' + id + '?')) return;
        try{
          const headers = await getAuthHeaders(); headers['Content-Type'] = 'application/json';
          const res = await fetch(`/admin/api/admin/requests/${id}/approve`, { method: 'POST', headers, body: JSON.stringify({}) });
          if(res.ok){ await loadStats(); await loadRequests(document.querySelector('.status-filter')?.value); }
          else alert('Failed to approve');
        }catch(err){ console.error(err); alert('Error approving request'); }
      }));

      tbody.querySelectorAll('.action-btn.reject').forEach(btn => btn.addEventListener('click', async (e)=>{
        const id = e.currentTarget.dataset.id;
        if(!confirm('Reject request #' + id + '?')) return;
        try{
          const headers = await getAuthHeaders(); headers['Content-Type'] = 'application/json';
          const res = await fetch(`/admin/api/admin/requests/${id}/reject`, { method: 'POST', headers, body: JSON.stringify({}) });
          if(res.ok){ await loadStats(); await loadRequests(document.querySelector('.status-filter')?.value); }
          else alert('Failed to reject');
        }catch(err){ console.error(err); alert('Error rejecting request'); }
      }));

    }catch(err){ console.error('Failed to load requests list', err); }
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    loadStats();
    const statusFilter = document.querySelector('.status-filter');
    loadRequests(statusFilter ? statusFilter.value : 'all');
    if(statusFilter){ statusFilter.addEventListener('change', ()=> loadRequests(statusFilter.value)); }

    // Refresh stats periodically (e.g., every 30s)
    setInterval(loadStats, 30000);
  });
})();
