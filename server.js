const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/summary', async (req, res) => {
  try {
    const summary = await db.getSummary();
    res.json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal memuat ringkasan cuti.' });
  }
});

app.get('/api/employees', async (req, res) => {
  try {
    const employees = await db.getEmployees();
    res.json(employees);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal memuat data karyawan.' });
  }
});

app.get('/api/leave', async (req, res) => {
  try {
    const leaves = await db.getLeaveRequests();
    res.json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal memuat data cuti.' });
  }
});

app.post('/api/leave', async (req, res) => {
  const { employee_id, type, start_date, end_date, reason } = req.body;
  if (!employee_id || !type || !start_date || !end_date) {
    return res.status(400).json({ error: 'Lengkapi semua field cuti yang diperlukan.' });
  }

  try {
    const result = await db.addLeaveRequest({ employee_id, type, start_date, end_date, reason });
    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menambahkan permintaan cuti.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server jalan di port ${PORT}`);
});