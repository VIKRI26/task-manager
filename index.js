const express = require('express');
const pool = require('./db');

const app = express();
const PORT = 3000;

// ─────────────────────────────────────────
// Middleware: Parse JSON body
// ─────────────────────────────────────────
app.use(express.json());

// ─────────────────────────────────────────
// Middleware: Custom Logging
// ─────────────────────────────────────────
app.use((req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${now}] ${req.method} ${req.url}`);
  next();
});

// ─────────────────────────────────────────
// GET /tasks — Ambil semua tugas
// ─────────────────────────────────────────
app.get('/tasks', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tasks ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

// ─────────────────────────────────────────
// GET /tasks/:id — Ambil satu tugas by ID
// ─────────────────────────────────────────
app.get('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Task dengan ID ${id} tidak ditemukan` });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

// ─────────────────────────────────────────
// POST /tasks — Tambah tugas baru
// ─────────────────────────────────────────
app.post('/tasks', async (req, res) => {
  const { title, description } = req.body;

  // Validasi: title tidak boleh kosong atau hanya spasi
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Field title tidak boleh kosong atau hanya berisi spasi' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title.trim(), description || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

// ─────────────────────────────────────────
// PUT /tasks/:id — Update tugas
// ─────────────────────────────────────────
app.put('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, is_completed } = req.body;

  try {
    // Cek apakah task ada
    const check = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: `Task dengan ID ${id} tidak ditemukan` });
    }

    const existing = check.rows[0];
    const updatedTitle       = title        !== undefined ? title.trim()    : existing.title;
    const updatedDescription = description  !== undefined ? description     : existing.description;
    const updatedCompleted   = is_completed !== undefined ? is_completed    : existing.is_completed;

    // Validasi title jika dikirim
    if (!updatedTitle || updatedTitle.trim() === '') {
      return res.status(400).json({ error: 'Field title tidak boleh kosong' });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, is_completed = $3
       WHERE id = $4
       RETURNING *`,
      [updatedTitle, updatedDescription, updatedCompleted, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

// ─────────────────────────────────────────
// DELETE /tasks/:id — Hapus tugas
// ─────────────────────────────────────────
app.delete('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Task dengan ID ${id} tidak ditemukan` });
    }
    res.json({ message: `Task ID ${id} berhasil dihapus`, task: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

// ─────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
