const API_URL = 'http://localhost:5000/api';

// --- AUTH PAGE LOGIC ---
let isLogin = true;
const authForm = document.getElementById('auth-form');

if (authForm) {
  const toggleLink = document.getElementById('toggle-link');
  toggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLogin = !isLogin;
    document.getElementById('form-title').innerText = isLogin ? 'Login' : 'Register';
    document.getElementById('submit-btn').innerText = isLogin ? 'Login' : 'Register';
    document.getElementById('name-group').style.display = isLogin ? 'none' : 'block';
    document.getElementById('role-group').style.display = isLogin ? 'none' : 'block';
    document.getElementById('toggle-text').innerText = isLogin
      ? "Don't have an account?"
      : 'Already have an account?';
    toggleLink.innerText = isLogin ? 'Register' : 'Login';
  });

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const name = document.getElementById('name').value;
    const role = document.getElementById('role').value;

    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    const body = isLogin ? { email, password } : { name, email, password, role };

    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message);

    if (isLogin) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'dashboard.html';
    } else {
      alert('Registered successfully! Please login.');
      toggleLink.click();
    }
  });
}

// --- SHARED PROTECTED PAGE LOGIC ---
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!authForm && (!token || !user)) {
  window.location.href = 'index.html';
}

if (document.getElementById('user-display') && user) {
  document.getElementById('user-display').innerText = `${user.name} | ${user.role}`;
  if (user.role === 'APPROVER') {
    const navNew = document.getElementById('nav-new-request');
    const btnNew = document.getElementById('btn-new-request');
    if (navNew) navNew.style.display = 'none';
    if (btnNew) btnNew.style.display = 'none';
  }
}

async function logout() {
  await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'include',
  });
  localStorage.clear();
  window.location.href = 'index.html';
}

// --- DASHBOARD LOGIC ---
const tableBody = document.getElementById('requests-table-body');
if (tableBody) {
  loadRequests();
}

async function loadRequests() {
  const res = await fetch(`${API_URL}/requests`, {
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'include',
  });
  const requests = await res.json();

  let pending = 0, approved = 0, rejected = 0;
  tableBody.innerHTML = '';

  requests.forEach((req) => {
    if (req.status === 'PENDING') pending++;
    if (req.status === 'APPROVED') approved++;
    if (req.status === 'REJECTED') rejected++;

    let actionHTML = '—';
    if (user.role === 'APPROVER' && req.status === 'PENDING') {
      actionHTML = `
        <button class="btn btn-approve" onclick="updateStatus('${req._id}', 'APPROVED')">Approve</button>
        <button class="btn btn-reject" onclick="updateStatus('${req._id}', 'REJECTED')">Reject</button>
      `;
    }

    tableBody.innerHTML += `
      <tr>
        <td>${req.title}</td>
        <td>${req.category}</td>
        <td>${req.createdBy?.name || 'Unknown'}</td>
        <td>₹${req.cost.toLocaleString('en-IN')}</td>
        <td><span class="badge ${req.status}">${req.status}</span></td>
        <td>${actionHTML}</td>
      </tr>
    `;
  });

  document.getElementById('count-pending').innerText = pending;
  document.getElementById('count-approved').innerText = approved;
  document.getElementById('count-rejected').innerText = rejected;
}

async function updateStatus(id, status) {
  const res = await fetch(`${API_URL}/requests/${id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    body: JSON.stringify({ status }),
  });

  const data = await res.json();
  if (!res.ok) return alert(data.message);
  loadRequests();
}

// --- NEW REQUEST PAGE LOGIC ---
const newReqForm = document.getElementById('new-request-form');
if (newReqForm) {
  newReqForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      title: document.getElementById('req-title').value,
      category: document.getElementById('req-category').value,
      priority: document.getElementById('req-priority').value,
      cost: Number(document.getElementById('req-cost').value),
      description: document.getElementById('req-desc').value,
    };

    const res = await fetch(`${API_URL}/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      credentials: 'include',
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message);

    alert('Request submitted!');
    window.location.href = 'dashboard.html';
  });
}