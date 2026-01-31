require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const express = require('express');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const { DATA_FILE } = require('./db');

const app = express();

// -------------------- Nodemailer --------------------
const MAIL_FROM = "stuniversity031@gmail.com"; // locked
const MAIL_TO = "stuniversity031@gmail.com";

const mailTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// Verify transporter at startup
mailTransporter.verify((error) => {
  if (error) console.error("❌ Mail transporter verification failed:", error);
  else console.log("✅ Mail transporter ready");
});

// Email send function
async function sendFeedbackEmail({ name, email, message }) {
  const mailOptions = {
    from: `"Feedback System" <${MAIL_FROM}>`,
    to: MAIL_TO,
    replyTo: email || MAIL_FROM,
    subject: "New Feedback Submission",
    text: `New feedback received:\n\nName: ${name || "N/A"}\nEmail: ${email || "N/A"}\n\nMessage:\n${message}`,
  };
  await mailTransporter.sendMail(mailOptions);
}

// -------------------- Middleware --------------------
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/health', (req, res) => res.json({ message: 'Server is live' }));

// -------------------- Feedback routes --------------------

// POST /api/feedback
app.post('/api/feedback', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validate message
    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required and cannot be empty' });
    }

    // Persist feedback
    const feedbackData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const entry = {
      id: uuidv4(),
      name: name || 'N/A',
      email: email || 'N/A',
      message,
      timestamp: new Date().toISOString(),
    };
    feedbackData.push(entry);
    fs.writeFileSync(DATA_FILE, JSON.stringify(feedbackData, null, 2));

    // Send email
    await sendFeedbackEmail(entry);

    return res.json({ success: true, feedback: entry });
  } catch (err) {
    console.error('Error handling feedback:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/feedback/latest
app.get('/api/feedback/latest', (req, res) => {
  try {
    let feedback = [];
    try {
      feedback = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (!Array.isArray(feedback)) feedback = [];
    } catch { feedback = []; }

    const latest = feedback.slice(-10);
    res.json({ count: latest.length, data: latest });
  } catch (err) {
    console.error('Error reading feedback:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// SPA fallback
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
  next();
});

// -------------------- Start server --------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

