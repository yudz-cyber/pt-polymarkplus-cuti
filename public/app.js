const summaryCards = {
  employees: document.getElementById('card-employees'),
  requests: document.getElementById('card-requests'),
  pending: document.getElementById('card-pending'),
  approved: document.getElementById('card-approved')
};
const leaveTableBody = document.getElementById('leave-table-body');
const modal = document.getElementById('modal');
const openFormButton = document.getElementById('open-form');
const closeFormButton = document.getElementById('close-form');
const leaveForm = document.getElementById('leave-form');
const employeeSelect = document.getElementById('employee-select');

async function fetchSummary() {
  const res = await fetch('/api/summary');
  const data = await res.json();
  summaryCards.employees.textContent = data.employees;
  summaryCards.requests.textContent = data.leaveRequests;
  summaryCards.pending.textContent = data.pending;
  summaryCards.approved.textContent = data.approved;
}

async function fetchLeaveRequests() {
  const res = await fetch('/api/leave');
  const leaves = await res.json();
  leaveTableBody.innerHTML = leaves.map((item) => `
    <tr>
      <td>${item.employee_name}</td>
      <td>${item.department}</td>
      <td>${item.type}</td>
      <td>${item.start_date} → ${item.end_date}</td>
      <td><span class="status ${item.status.toLowerCase()}">${item.status}</span></td>
    </tr>
  `).join('');
}

async function fetchEmployees() {
  const res = await fetch('/api/employees');
  const employees = await res.json();
  employeeSelect.innerHTML = employees.map((employee) => `
    <option value="${employee.id}">${employee.name} — ${employee.department}</option>
  `).join('');
}

function openModal() {
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
  leaveForm.reset();
}

leaveForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    employee_id: parseInt(employeeSelect.value, 10),
    type: document.getElementById('type-select').value,
    start_date: document.getElementById('start-date').value,
    end_date: document.getElementById('end-date').value,
    reason: document.getElementById('reason').value.trim()
  };

  const res = await fetch('/api/leave', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const data = await res.json();
    alert(data.error || 'Terjadi kesalahan saat mengirim permintaan cuti.');
    return;
  }

  await refreshData();
  closeModal();
  alert('Permintaan cuti berhasil dikirim.');
});

openFormButton.addEventListener('click', openModal);
closeFormButton.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

async function refreshData() {
  await Promise.all([fetchSummary(), fetchLeaveRequests()]);
}

async function init() {
  await Promise.all([fetchEmployees(), refreshData()]);
}

init();
