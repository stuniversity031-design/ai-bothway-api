const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const db = require('./db');
const nodemailer = require('nodemailer');

// =======================
// Nodemailer Configuration
// =======================

const MAIL_FROM = "stuniversity031@gmail.com"; // LOCKED – must match Gmail auth
const MAIL_TO = "stuniversity031@gmail.com";   // LOCKED – prevents Gmail bounce

// Create transporter
const mailTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// Verify transporter at startup
mailTransporter.verify((error) => {
  if (error) {
    console.error("❌ Mail transporter verification failed:", error);
  } else {
    console.log("✅ Mail transporter ready");
  }
});

// ---------- MIDDLEWARE ----------
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/health', (req, res) => {
  res.json({ message: 'Two-way API is live' });
});

// SPA fallback
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
  next();
});

// ---------- WEBSOCKETS ----------
io.on('connection', (socket) => {
  console.log('Client connected');

  const ROOM = 'main';
  socket.join(ROOM);

  socket.on('client-message', async (payload) => {
    console.log('📩 Feedback received');

    // Save to disk
    const existing = JSON.parse(fs.readFileSync(DATA_FILE));
    const entry = {
      ...payload,
      receivedAt: new Date().toISOString(),
    };
    existing.push(entry);
    fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2));

    // Send email (if enabled)
    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"AI Feedback" <${process.env.SMTP_USER}>`,
          to: process.env.FEEDBACK_TO || process.env.SMTP_USER,
          subject: 'New AI Platform Feedback',
          text: JSON.stringify(entry, null, 2),
        });
        console.log('📨 Email sent');
      } catch (err) {
        console.error('❌ Email failed:', err.message);
      }
    }

    // Stream confirmation
    const response = 'Feedback received and processed';
    response.split(' ').forEach((word, i) => {
      setTimeout(() => {
        io.to(ROOM).emit('server-message', word + ' ');
      }, i * 150);
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// ---------- START ----------
// ---------- HTTP FEEDBACK ENDPOINT ----------
app.post('/api/feedback', async (req, res) => {
  try {
    const payload = req.body;

    // Save to disk
    const existing = JSON.parse(fs.readFileSync(DATA_FILE));
    const entry = {
      ...payload,
      receivedAt: new Date().toISOString(),
    };
    existing.push(entry);
    fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2));

    // Send email if enabled
    if (transporter) {
      await transporter.sendMail({
        from: `"Feedback Bot" <${process.env.SMTP_USER}>`,
        to: process.env.FEEDBACK_TO || process.env.SMTP_USER,
        subject: 'New Feedback Submission',
        text: JSON.stringify(entry, null, 2),
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// ---------- HTTP FEEDBACK ENDPOINT ----------
app.post('/api/feedback', async (req, res) => {
  try {
    const payload = req.body;

    // Read existing feedback
    const existing = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

    // Create new entry
    const entry = {
      ...payload,
      receivedAt: new Date().toISOString(),
    };

    // Save to disk
    existing.push(entry);
    fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2));

    // Send email (if enabled)
    if (transporter) {
      await transporter.sendMail({
        from: `"Feedback Bot" <${process.env.SMTP_USER}>`,
        to: process.env.FEEDBACK_TO || process.env.SMTP_USER,
        subject: 'New Feedback Submission',
        text: JSON.stringify(entry, null, 2),
      });
    }

    // Respond to client
    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// ---------- GET ALL FEEDBACK ----------
app.get('/api/feedback/all', (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) return res.json([]);
    const allFeedback = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    res.json(allFeedback);
  } catch (err) {
    console.error('Error reading feedback:', err);
    res.status(500).json({ success: false, error: 'Failed to read feedback' });
  }
});

// ---------- START SERVER ----------
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

