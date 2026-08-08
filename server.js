require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { customAlphabet } = require('nanoid');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI environment variable. Set it before starting the server.');
}

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// ---------- Data model ----------
const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  nic: { type: String, required: true },
  phone: { type: String },
  numberOfPeople: { type: Number, default: 1 },
  status: { type: String, enum: ['valid', 'used'], default: 'valid' },
  registeredAt: { type: Date, default: Date.now },
  usedAt: { type: Date, default: null }
});

const Ticket = mongoose.model('Ticket', ticketSchema);

// Ticket IDs use an unambiguous alphabet (no 0/O/1/I) so they're easy to read/type manually
const genId = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);

async function generateUniqueTicketId() {
  let id;
  let exists = true;
  while (exists) {
    id = 'T-' + genId();
    exists = await Ticket.exists({ ticketId: id });
  }
  return id;
}

// ---------- API routes ----------

// Register a new person -> creates a ticket
app.post('/api/register', async (req, res) => {
  try {
    const { name, nic, phone, numberOfPeople } = req.body;
    if (!name || !nic) {
      return res.status(400).json({ error: 'Name and NIC are required' });
    }
    const ticketId = await generateUniqueTicketId();
    const ticket = await Ticket.create({
      ticketId,
      name: String(name).trim(),
      nic: String(nic).trim(),
      phone: phone ? String(phone).trim() : '',
      numberOfPeople: Number(numberOfPeople) > 0 ? Number(numberOfPeople) : 1
    });
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not register ticket' });
  }
});

// List / search tickets
app.get('/api/tickets', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    let filter = {};
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter = { $or: [{ name: regex }, { nic: regex }, { ticketId: regex }] };
    }
    const tickets = await Ticket.find(filter).sort({ registeredAt: -1 }).limit(500);
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch tickets' });
  }
});

// Get one ticket by ID
app.get('/api/tickets/:ticketId', async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId.toUpperCase() });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch ticket' });
  }
});

// Scan / check in a ticket
app.post('/api/checkin/:ticketId', async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId.toUpperCase() });
    if (!ticket) {
      return res.json({ found: false });
    }
    if (ticket.status === 'used') {
      return res.json({ found: true, alreadyUsed: true, ticket });
    }
    ticket.status = 'used';
    ticket.usedAt = new Date();
    await ticket.save();
    res.json({ found: true, alreadyUsed: false, ticket });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not check in ticket' });
  }
});

// Serve the frontend for any other route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
