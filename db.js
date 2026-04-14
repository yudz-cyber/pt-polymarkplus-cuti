const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, 'data');
const dbPath = path.join(dataDir, 'leave.db');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Gagal membuka database:', err);
    process.exit(1);
  }
});

const initSql = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  position TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'Menunggu',
  created_at TEXT NOT NULL,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);
`;

db.exec(initSql, (err) => {
  if (err) {
    console.error('Gagal membuat tabel:', err);
    process.exit(1);
  }

  db.get('SELECT COUNT(*) AS count FROM employees', (err, row) => {
    if (err) return console.error(err);
    if (row.count === 0) {
      const employees = [
        ['Rina Saputra', 'HRD', 'Supervisor'],
        ['Bayu Setiawan', 'IT', 'Staff IT'],
        ['Maya Pratiwi', 'Finance', 'Accounting'],
        ['Andi Nugroho', 'Produksi', 'Operator']
      ];
      const stmt = db.prepare('INSERT INTO employees (name, department, position) VALUES (?, ?, ?)');
      employees.forEach((item) => stmt.run(item));
      stmt.finalize();
    }
  });

  db.get('SELECT COUNT(*) AS count FROM leave_requests', (err, row) => {
    if (err) return console.error(err);
    if (row.count === 0) {
      const requests = [
        [1, 'Cuti Tahunan', '2026-05-10', '2026-05-12', 'Liburan keluarga', 'Disetujui'],
        [3, 'Cuti Sakit', '2026-04-15', '2026-04-16', 'Demam tinggi', 'Menunggu'],
        [2, 'Cuti Penting', '2026-04-25', '2026-04-25', 'Kunjungan urgent', 'Disetujui']
      ];
      const stmt = db.prepare(
        'INSERT INTO leave_requests (employee_id, type, start_date, end_date, reason, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'  
      );
      requests.forEach((item) => stmt.run([...item, new Date().toISOString()]));
      stmt.finalize();
    }
  });
});

function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID });
    });
  });
}

module.exports = {
  getEmployees: () => query('SELECT id, name, department, position FROM employees ORDER BY name'),
  getLeaveRequests: () => query(`
    SELECT lr.id, e.name AS employee_name, e.department, lr.type, lr.start_date, lr.end_date, lr.reason, lr.status, lr.created_at
    FROM leave_requests lr
    JOIN employees e ON e.id = lr.employee_id
    ORDER BY lr.created_at DESC
  `),
  addLeaveRequest: ({ employee_id, type, start_date, end_date, reason }) =>
    run(
      'INSERT INTO leave_requests (employee_id, type, start_date, end_date, reason, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [employee_id, type, start_date, end_date, reason || '-', 'Menunggu', new Date().toISOString()]
    ),
  getSummary: async () => {
    const totalEmployees = await query('SELECT COUNT(*) AS count FROM employees');
    const totalRequests = await query('SELECT COUNT(*) AS count FROM leave_requests');
    const pending = await query("SELECT COUNT(*) AS count FROM leave_requests WHERE status = 'Menunggu'");
    const approved = await query("SELECT COUNT(*) AS count FROM leave_requests WHERE status = 'Disetujui'");
    return {
      employees: totalEmployees[0].count,
      leaveRequests: totalRequests[0].count,
      pending: pending[0].count,
      approved: approved[0].count
    };
  }
};
