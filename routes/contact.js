const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const contactsFile = path.join(__dirname, '../data/contacts.json');
const newsletterFile = path.join(__dirname, '../data/newsletter.json');

const readFile = (file) => {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
};

const writeFile = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER || 'mosesdanielngbede001@gmail.com',
      pass: process.env.EMAIL_PASS || ''
    }
  });
};

// POST /api/contact - Submit contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message, phone } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email and message are required.' });
    }

    const contacts = readFile(contactsFile);
    const newContact = {
      id: String(Date.now()),
      name: name.trim(),
      email: email.trim(),
      phone: phone || '',
      subject: subject || 'General Inquiry',
      message: message.trim(),
      status: 'unread',
      createdAt: new Date().toISOString()
    };

    contacts.push(newContact);
    writeFile(contactsFile, contacts);

    // Try to send email notification
    if (process.env.EMAIL_PASS && process.env.EMAIL_PASS !== 'your_gmail_app_password_here') {
      try {
        const transporter = createTransporter();
        await transporter.sendMail({
          from: `"Luxe Parfums Website" <${process.env.EMAIL_FROM}>`,
          to: process.env.CONTACT_EMAIL || 'mosesdanielngbede001@gmail.com',
          subject: `New Contact Form: ${subject || 'General Inquiry'} - from ${name}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a2e; color: #f8f4ef; padding: 30px; border-radius: 10px;">
              <h2 style="color: #c8963e; border-bottom: 2px solid #c8963e; padding-bottom: 10px;">New Contact Message</h2>
              <p><strong style="color: #c8963e;">Name:</strong> ${name}</p>
              <p><strong style="color: #c8963e;">Email:</strong> ${email}</p>
              ${phone ? `<p><strong style="color: #c8963e;">Phone:</strong> ${phone}</p>` : ''}
              <p><strong style="color: #c8963e;">Subject:</strong> ${subject || 'General Inquiry'}</p>
              <div style="background: #0f0f1a; padding: 15px; border-radius: 8px; border-left: 4px solid #c8963e; margin-top: 10px;">
                <p><strong style="color: #c8963e;">Message:</strong></p>
                <p>${message}</p>
              </div>
              <p style="margin-top: 20px; font-size: 12px; color: #888;">Received on ${new Date().toLocaleString()}</p>
            </div>
          `
        });
      } catch (emailErr) {
        console.warn('Email notification failed:', emailErr.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully! We will get back to you shortly.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/contact - Get all contacts (admin)
router.get('/', require('../middleware/auth'), (req, res) => {
  try {
    const contacts = readFile(contactsFile);
    res.json({ success: true, data: contacts, total: contacts.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/contact/newsletter - Subscribe to newsletter
router.post('/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Valid email required.' });
    }

    const subscribers = readFile(newsletterFile);
    const exists = subscribers.find(s => s.email === email);
    if (exists) {
      return res.json({ success: true, message: 'You are already subscribed!' });
    }

    subscribers.push({ email, subscribedAt: new Date().toISOString() });
    writeFile(newsletterFile, subscribers);

    res.status(201).json({ success: true, message: 'Thank you for subscribing to our newsletter!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
