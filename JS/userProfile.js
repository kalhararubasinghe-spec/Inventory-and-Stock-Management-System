/**
 * STOCKR — userProfile.js
 * Location: src/main/resources/static/JS/
 *
 * Handles:
 *  - Loading profile data from sessionStorage / API
 *  - Update Student ID
 *  - Change Email (with password confirmation)
 *  - Change Password
 *  - Custom cursor, toggle password visibility, strength bar, toasts
 */

'use strict';

const API_BASE = 'http://localhost:8080/api/auth';

/* Redirect to login if not logged in */
if (!sessionStorage.getItem('userEmail') && !sessionStorage.getItem('userName')) {
  window.location.href = 'login.html';
}

/* ═══════════════════════════════════════════════════════
   CUSTOM CURSOR
═══════════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════════ */
let toastTimer = null;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = type === 'success' ? '✓  ' + msg : '✕  ' + msg;
  t.className   = 'show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 3500);
}

/* ═══════════════════════════════════════════════════════
   FIELD MESSAGE HELPERS
═══════════════════════════════════════════════════════ */
function showMsg(id, text, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className   = `field-msg show ${type}`;
}
function clearMsg(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = 'field-msg';
  el.textContent = '';
}

/* ═══════════════════════════════════════════════════════
   TOGGLE PASSWORD VISIBILITY
═══════════════════════════════════════════════════════ */
function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    btn.style.opacity = '0.8';
  } else {
    inp.type = 'password';
    btn.style.opacity = '0.4';
  }
}

/* ═══════════════════════════════════════════════════════
   BUTTON LOADING STATE
═══════════════════════════════════════════════════════ */
function setBtnLoading(id, loading, label) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.disabled = loading;
  if (loading) {
    btn.classList.add('loading');
    btn.textContent = label;
  } else {
    btn.classList.remove('loading');
    btn.textContent = label;
  }
}

/* ═══════════════════════════════════════════════════════
   PASSWORD STRENGTH (reused from login.js)
═══════════════════════════════════════════════════════ */
function checkStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  const fill  = document.getElementById('pw-strength-fill');
  const label = document.getElementById('pw-strength-label');
  const wrap  = document.getElementById('pw-strength-wrap');

  if (pw.length > 0) wrap.classList.add('show');
  else { wrap.classList.remove('show'); return; }

  const pct   = [0, 20, 40, 65, 85, 100][score];
  const color = ['#ff2d78','#ff2d78','#ffb800','#ffb800','#00ffe0','#d4ff00'][score];
  const text  = ['','Weak','Weak','Fair','Strong','Very Strong'][score];
  fill.style.width      = pct + '%';
  fill.style.background = color;
  label.textContent     = 'Strength: ' + text;
}

document.getElementById('new-pw').addEventListener('input', e => {
  checkStrength(e.target.value);
});

/* ═══════════════════════════════════════════════════════
   LOAD PROFILE  (from sessionStorage, supplement via API)
═══════════════════════════════════════════════════════ */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day:'2-digit', month:'short', year:'numeric'
  });
}

function renderProfile(data) {
  const name      = data.name      || sessionStorage.getItem('userName') || '?';
  const email     = data.email     || sessionStorage.getItem('userEmail') || '—';
  const role      = data.role      || sessionStorage.getItem('userRole')  || '—';
  const studentId = data.studentId || sessionStorage.getItem('userStudentId') || null;
  const isActive  = data.isActive !== undefined ? data.isActive : true;
  const createdAt = data.createdAt || null;
  const lastLogin = data.lastLogin || null;

  /* Nav & avatar */
  if (role === 'admin') {
    const dashBtn = document.getElementById('nav-dashboard');
    if (dashBtn) dashBtn.style.display = 'inline';
  }

  document.getElementById('nav-user-name').textContent = name;
  document.getElementById('avatar-initials').textContent = name.charAt(0).toUpperCase();
  document.getElementById('profile-name').textContent = name;
  document.getElementById('profile-email').textContent = email;

  /* Badges */
  document.getElementById('badge-role').textContent = '◉ ' + role.toUpperCase();
  if (studentId) {
    const idBadge = document.getElementById('badge-id');
    idBadge.textContent = 'ID: ' + studentId;
    idBadge.style.display = 'inline';
  }
  document.getElementById('badge-status').textContent = isActive ? '● ACTIVE' : '○ SUSPENDED';

  /* Info rows */
  document.getElementById('info-name').textContent      = name;
  document.getElementById('info-student-id').textContent = studentId || '—';
  document.getElementById('info-role').textContent      = role.charAt(0).toUpperCase() + role.slice(1);
  document.getElementById('info-status').textContent    = isActive ? 'Active' : 'Suspended';
  document.getElementById('info-created').textContent   = formatDate(createdAt);
  document.getElementById('info-last-login').textContent = formatDate(lastLogin);

  /* Pre-fill forms */
  document.getElementById('current-email').value        = email;
  document.getElementById('student-id-input').value     = studentId || '';

  /* Store for reference */
  sessionStorage.setItem('userName',      name);
  sessionStorage.setItem('userEmail',     email);
  sessionStorage.setItem('userRole',      role);
  if (studentId) {
    sessionStorage.setItem('userStudentId', studentId);
  } else {
    sessionStorage.removeItem('userStudentId');
  }
}

async function loadProfile() {
  /* Try to load from API first, fallback to sessionStorage */
  const userEmail = sessionStorage.getItem('userEmail');
  const userId    = sessionStorage.getItem('userId');

  if (!userEmail && !userId) {
    /* Not logged in */
    renderProfile({
      name:  sessionStorage.getItem('userName') || 'Guest',
      email: '—',
      role:  sessionStorage.getItem('userRole') || 'user',
    });
    return;
  }

  try {
    const res  = await fetch(`${API_BASE}/profile?email=${encodeURIComponent(userEmail)}`, {
      method:      'GET',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      renderProfile(data);
    } else {
      /* Fallback to sessionStorage */
      renderProfile({
        name:      sessionStorage.getItem('userName')      || '?',
        email:     sessionStorage.getItem('userEmail')     || '—',
        role:      sessionStorage.getItem('userRole')      || 'user',
        studentId: sessionStorage.getItem('userStudentId') || null
      });
    }
  } catch {
    /* Server offline — use session data */
    renderProfile({
      name:      sessionStorage.getItem('userName')      || '?',
      email:     sessionStorage.getItem('userEmail')     || '—',
      role:      sessionStorage.getItem('userRole')      || 'user',
      studentId: sessionStorage.getItem('userStudentId') || null
    });
  }
}

/* ═══════════════════════════════════════════════════════
   FORM 1 — UPDATE STUDENT ID
═══════════════════════════════════════════════════════ */
document.getElementById('student-id-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  clearMsg('student-id-msg');

  const studentId = document.getElementById('student-id-input').value.trim();

  if (studentId.length > 0 && !/^[A-Za-z0-9\-_]{3,20}$/.test(studentId)) {
    showMsg('student-id-msg', 'ID must be 3–20 alphanumeric characters.', 'err');
    return;
  }

  setBtnLoading('student-id-btn', true, 'Updating...');

  try {
    const res = await fetch(`${API_BASE}/profile/student-id`, {
      method:      'PUT',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({
        email:     sessionStorage.getItem('userEmail'),
        studentId: studentId || null
      })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      sessionStorage.setItem('userStudentId', studentId);
      document.getElementById('info-student-id').textContent = studentId || '—';
      const badge = document.getElementById('badge-id');
      if (studentId) {
        badge.textContent = 'ID: ' + studentId;
        badge.style.display = 'inline';
      } else {
        badge.style.display = 'none';
      }
      showMsg('student-id-msg', 'Student ID updated successfully!', 'ok');
      showToast('Student ID updated!', 'success');
    } else {
      showMsg('student-id-msg', data.message || 'Update failed. Please try again.', 'err');
    }
  } catch {
    showMsg('student-id-msg', 'Cannot connect to the server.', 'err');
  }

  setBtnLoading('student-id-btn', false, 'Update ID');
});

/* ═══════════════════════════════════════════════════════
   FORM 2 — CHANGE EMAIL
═══════════════════════════════════════════════════════ */
document.getElementById('email-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  clearMsg('new-email-msg');

  const newEmail  = document.getElementById('new-email').value.trim();
  let valid = true;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newEmail)) {
    showMsg('new-email-msg', 'Please enter a valid email address.', 'err');
    valid = false;
  }
  if (!valid) return;

  const currentEmail = sessionStorage.getItem('userEmail');
  if (newEmail === currentEmail) {
    showMsg('new-email-msg', 'New email is the same as the current email.', 'err');
    return;
  }

  setBtnLoading('email-btn', true, 'Updating...');

  try {
    const res = await fetch(`${API_BASE}/profile/email`, {
      method:      'PUT',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({
        email:       currentEmail,
        newEmail:    newEmail
      })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      sessionStorage.setItem('userEmail', newEmail);
      document.getElementById('current-email').value  = newEmail;
      document.getElementById('profile-email').textContent = newEmail;
      document.getElementById('new-email').value       = '';
      showMsg('new-email-msg', 'Email changed successfully!', 'ok');
      showToast('Email updated successfully!', 'success');
    } else {
      const msg = data.message || 'Update failed. Please try again.';
      showMsg('new-email-msg', msg, 'err');
    }
  } catch {
    showMsg('email-pw-msg', 'Cannot connect to the server.', 'err');
  }

  setBtnLoading('email-btn', false, 'Change Email');
});

/* ═══════════════════════════════════════════════════════
   FORM 3 — CHANGE PASSWORD
═══════════════════════════════════════════════════════ */
document.getElementById('password-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  clearMsg('new-pw-msg');
  clearMsg('confirm-pw-msg');

  const newPw     = document.getElementById('new-pw').value;
  const confirmPw = document.getElementById('confirm-pw').value;
  let valid = true;

  const pwRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
  if (!pwRegex.test(newPw)) {
    showMsg('new-pw-msg', 'Min 8 chars, 1 uppercase, 1 number, 1 symbol.', 'err');
    valid = false;
  }

  if (newPw !== confirmPw) {
    showMsg('confirm-pw-msg', 'Passwords do not match.', 'err');
    valid = false;
  }

  if (!valid) return;

  setBtnLoading('pw-btn', true, 'Updating...');

  try {
    const res = await fetch(`${API_BASE}/profile/password`, {
      method:      'PUT',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({
        email:       sessionStorage.getItem('userEmail'),
        newPassword:    newPw
      })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      document.getElementById('new-pw').value     = '';
      document.getElementById('confirm-pw').value = '';
      document.getElementById('pw-strength-wrap').classList.remove('show');
      showMsg('confirm-pw-msg', 'Password changed successfully!', 'ok');
      showToast('Password updated! Please log in again.', 'success');
      /* Force re-login after password change */
      setTimeout(() => {
        sessionStorage.clear();
        window.location.href = 'login.html';
      }, 2500);
    } else {
      const msg = data.message || 'Update failed. Please try again.';
      showMsg('new-pw-msg', msg, 'err');
    }
  } catch {
    showMsg('new-pw-msg', 'Cannot connect to the server.', 'err');
  }

  setBtnLoading('pw-btn', false, 'Change Password');
});

/* ═══════════════════════════════════════════════════════
   LOGOUT
═══════════════════════════════════════════════════════ */
document.getElementById('nav-logout').addEventListener('click', function (e) {
  e.preventDefault();
  sessionStorage.clear();
  window.location.href = 'login.html';
});

/* ═══════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════ */
loadProfile();
