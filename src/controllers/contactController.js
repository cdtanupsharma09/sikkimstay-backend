const { getDatabase } = require('../config/db');

function submitContact(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    if (message.trim().length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters' });
    }

    const db = getDatabase();
    const stmt = db.prepare(
      'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(name.trim(), email.trim(), subject.trim(), message.trim());

    res.status(201).json({ message: 'Your message has been sent. We will get back to you soon!', id: result.lastInsertRowid });
  } catch (err) {
    next(err);
  }
}

function getContacts(req, res, next) {
  try {
    const db = getDatabase();
    const { status } = req.query;
    let query = 'SELECT * FROM contact_messages';
    const params = [];
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    const messages = db.prepare(query).all(...params);
    res.json(messages);
  } catch (err) {
    next(err);
  }
}

function updateContactStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['unread', 'read', 'replied'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const db = getDatabase();
    const result = db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, id);
    if (result.changes === 0) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: 'Status updated' });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitContact, getContacts, updateContactStatus };
