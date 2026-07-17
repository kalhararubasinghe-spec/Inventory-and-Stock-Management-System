/* ============================================
   STOCKR — adminDashboard.js
   Location: src/main/resources/static/JS/
============================================ */

'use strict';

const API_BASE = 'http://localhost:8080/api/admin';

// ── AUTH CHECK ──
// Ensure user is logged in and has the 'admin' role
const userEmail = sessionStorage.getItem('userEmail');
const userRole  = sessionStorage.getItem('userRole');

if (!userEmail || userRole !== 'admin') {
  window.location.href = 'login.html';
}

document.getElementById('current-admin-name').textContent = `Admin: ${sessionStorage.getItem('userName') || userEmail}`;

/* ── CURSOR EFFECTS ── */
const cursor      = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursor-trail');
document.addEventListener('mousemove', e => {
  cursor.style.left      = e.clientX + 'px';
  cursor.style.top       = e.clientY + 'px';
  cursorTrail.style.left = e.clientX + 'px';
  cursorTrail.style.top  = e.clientY + 'px';
});
document.addEventListener('mousedown', () => {
  cursor.style.width = '8px'; cursor.style.height = '8px';
});
document.addEventListener('mouseup', () => {
  cursor.style.width = '14px'; cursor.style.height = '14px';
});

/* ── TOAST MESSAGES ── */
let toastTimer = null;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = type === 'success' ? '✓  ' + msg : '✕  ' + msg;
  t.className   = 'show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 3500);
}

/* ── SIDEBAR TOGGLE ── */
const sidebar     = document.getElementById('sidebar');
const menuToggle  = document.getElementById('menu-toggle');
menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
});

/* ── TAB SWITCHING ── */
const navItems = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');
const pageTitle = document.getElementById('page-title');
const pageSub = document.getElementById('page-sub');

// Map of tab IDs to their textual titles
const TAB_TITLES = {
  'tab-user':     { title: 'User Management', sub: '// VIEW AND MODIFY USER ACCESS ROLES' },
  'tab-product':  { title: 'Products',        sub: '// SYSTEM PRODUCT INVENTORY' },
  'tab-stock':    { title: 'Stock',           sub: '// MANAGE WAREHOUSE LEVELS' },
  'tab-order':    { title: 'Orders',          sub: '// TRACK CUSTOMER PURCHASES' },
  'tab-supplier': { title: 'Suppliers',       sub: '// VENDOR RELATIONSHIP MANAGEMENT' },
  'tab-category': { title: 'Categories',      sub: '// SYSTEM TAXONOMIES' },
  'tab-report':   { title: 'Reports',         sub: '// ANALYTICS AND EXPORTS' }
};

navItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    
    // Clear active states
    navItems.forEach(n => n.classList.remove('active'));
    tabContents.forEach(t => t.classList.remove('active'));

    // Set new active
    item.classList.add('active');
    const targetId = item.getAttribute('data-target');
    document.getElementById(targetId).classList.add('active');

    // Update Header Text
    const info = TAB_TITLES[targetId];
    if (info) {
      pageTitle.textContent = info.title;
      pageSub.textContent   = info.sub;
    }
  });
});

/* ── FETCH & RENDER USERS ── */
const tableBody = document.getElementById('user-table-body');

async function loadUsers() {
  try {
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Loading users...</td></tr>`;
    const res = await fetch(`${API_BASE}/users`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!res.ok) throw new Error('API down');
    const users = await res.json();
    renderUserTable(users);
  } catch (err) {
    console.error(err);
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--plasma);">Cannot reach the server.</td></tr>`;
    showToast('Failed to load user list', 'fail');
  }
}

function renderUserTable(users) {
  tableBody.innerHTML = '';
  
  if (users.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No users found.</td></tr>`;
    return;
  }

  // All valid roles from ENUM
  const allRoles = ['admin', 'manager', 'stocker', 'staff', 'user'];

  users.forEach(u => {
    const tr = document.createElement('tr');
    
    const statusClass = u.isActive ? 'active' : 'suspended';
    const statusText  = u.isActive ? 'ACTIVE' : 'SUSPENDED';

    // Build role <select> box dynamically
    let roleOptionsHTML = '';
    allRoles.forEach(r => {
      const selected = (u.role === r) ? 'selected' : '';
      roleOptionsHTML += `<option value="${r}" ${selected}>${r.toUpperCase()}</option>`;
    });

    tr.innerHTML = `
      <td>#${u.id}</td>
      <td style="color:#fff; letter-spacing:0.05em;">${u.name}</td>
      <td>${u.email}</td>
      <td>${u.studentId || '—'}</td>
      <td><span class="badge-status ${statusClass}" onclick="toggleStatus(${u.id})" style="cursor:pointer;" title="Click to toggle status">${statusText}</span></td>
      <td>
        <select class="role-select" id="role-sel-${u.id}" onchange="updateRole(${u.id})">
          ${roleOptionsHTML}
        </select>
      </td>
      <td>
        <button class="btn-danger" onclick="deleteUser(${u.id})" style="padding: 0.4rem 0.8rem; margin:0;">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

/* ── UPDATE ROLE API CALL ── */
window.updateRole = async function(userId) {
  const selectBox = document.getElementById(`role-sel-${userId}`);
  const newRole   = selectBox.value;

  try {
    const res = await fetch(`${API_BASE}/users/${userId}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    });

    const data = await res.json();
    if (res.ok && data.success) {
      showToast(data.message, 'success');
    } else {
      showToast(data.message || 'Failed to update role.', 'fail');
    }
  } catch (err) {
    console.error(err);
    showToast('Failed to connect to the server.', 'fail');
  }
};

/* ── TOGGLE STATUS API CALL ── */
window.toggleStatus = async function(userId) {
  try {
    const res = await fetch(`${API_BASE}/users/${userId}/status/toggle`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await res.json();
    if (res.ok && data.success) {
      showToast(data.message, 'success');
      loadUsers(); // Refresh the table logically
    } else {
      showToast(data.message || 'Failed to toggle status.', 'fail');
    }
  } catch (err) {
    console.error(err);
    showToast('Failed to connect to the server.', 'fail');
  }
};

/* ── DELETE USER API CALL ── */
window.deleteUser = async function(userId) {
  if (!confirm('Are you absolutely sure you want to permanently delete this user?')) return;

  try {
    const res = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await res.json();
    if (res.ok && data.success) {
      showToast(data.message, 'success');
      loadUsers(); // Full refresh
    } else {
      showToast(data.message || 'Failed to delete user.', 'fail');
    }
  } catch (err) {
    console.error(err);
    showToast('Failed to connect to the server.', 'fail');
  }
};

/* ── INITIALIZATION ── */
loadUsers();
