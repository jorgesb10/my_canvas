const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// === Members API ===

app.get('/api/members', (req, res) => {
  db.all('SELECT * FROM members', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/members', (req, res) => {
  const { name, role } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const query = 'INSERT INTO members (name, role) VALUES (?, ?)';
  db.run(query, [name, role], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.status(201).json({ id: this.lastID, name, role });
  });
});

// === Tasks API ===

app.get('/api/tasks', (req, res) => {
  db.all('SELECT * FROM tasks', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/tasks', (req, res) => {
  const { title, description, status, assigned_to } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const query = 'INSERT INTO tasks (title, description, status, assigned_to) VALUES (?, ?, ?, ?)';
  db.run(query, [title, description, status || 'To Do', assigned_to], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.status(201).json({
      id: this.lastID,
      title,
      description,
      status: status || 'To Do',
      assigned_to: assigned_to !== undefined ? assigned_to : null
    });
  });
});

app.put('/api/tasks/:id', (req, res) => {
  const { title, description, status, assigned_to } = req.body;
  const { id } = req.params;

  let query = 'UPDATE tasks SET ';
  const params = [];
  const fields = [];

  if (title !== undefined) { fields.push('title = ?'); params.push(title); }
  if (description !== undefined) { fields.push('description = ?'); params.push(description); }
  if (status !== undefined) { fields.push('status = ?'); params.push(status); }
  if (assigned_to !== undefined) { fields.push('assigned_to = ?'); params.push(assigned_to); }

  if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

  query += fields.join(', ') + ' WHERE id = ?';
  params.push(id);

  db.run(query, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) return res.status(404).json({ error: 'Task not found' });
    
    // Return updated task
    db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    });
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) return res.status(404).json({ error: 'Task not found' });
    res.status(204).send();
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
