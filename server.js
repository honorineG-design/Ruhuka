require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const { Pool } = require('pg');
const { randomUUID } = require('crypto');
const { Resend } = require('resend');
const uuidv4 = randomUUID;

const app = express();
const PORT = process.env.PORT || 3002;
const JWT_SECRET = process.env.JWT_SECRET || 'ruhuka-dev-secret-change-in-production';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const EMAIL_FROM = process.env.EMAIL_FROM || 'Ruhuka <noreply@ruhuka.app>';
const APP_URL = process.env.APP_URL || 'http://localhost:3002';
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const now = () => new Date().toISOString();
const PUB = 'id, name, email, role, phone, language, avatar, assigned_professional_id, assigned_professional_name, verified, created_at';

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('patient','professional')),
      phone TEXT,
      language TEXT DEFAULT 'en',
      avatar TEXT,
      assigned_professional_id TEXT,
      assigned_professional_name TEXT,
      verified INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS verification_codes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      code TEXT NOT NULL,
      purpose TEXT NOT NULL CHECK(purpose IN ('verify_email','reset_password')),
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      answers TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS screening_results (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      test_type TEXT NOT NULL,
      score INTEGER NOT NULL,
      severity TEXT NOT NULL,
      answers TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS mood_entries (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      mood TEXT NOT NULL,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      professional_id TEXT NOT NULL,
      patient_id TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      risk_level TEXT,
      message TEXT,
      read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS partnerships (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      organization TEXT,
      message TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS patient_notifications (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT,
      read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      professional_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      scheduled_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      professional_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      content TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);
  try { await pool.query("ALTER TABLE users ADD COLUMN verified INTEGER DEFAULT 0"); } catch {}
  await pool.query("UPDATE users SET verified = 1 WHERE email = 'therapist@ruhuka.app'");
}

async function seedDefaultTherapist() {
  try {
    const { rows } = await pool.query("SELECT id FROM users WHERE email = 'therapist@ruhuka.app'");
    if (rows.length === 0) {
      const id = uuidv4();
      const hash = await bcrypt.hash('RuhukaDefault2026!', 10);
      await pool.query(
        "INSERT INTO users (id, email, password_hash, name, role, phone, language, verified, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        [id, 'therapist@ruhuka.app', hash, 'Dr. Umutoni Claire', 'professional', '+250788123456', 'fr', 1, now()]
      );
      console.log('Default therapist seeded: therapist@ruhuka.app / RuhukaDefault2026!');
    }
  } catch (err) { console.error('Seeding error:', err.message); }
}

app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use((req, res, next) => { res.set('Cache-Control', 'no-store, no-cache, must-revalidate'); res.set('Pragma', 'no-cache'); next(); });
app.use(express.static(path.join(__dirname, 'public')));

function authRequired(req, res, next) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try { req.user = jwt.verify(h.split(' ')[1], JWT_SECRET); next(); }
  catch { return res.status(401).json({ error: 'Invalid token' }); }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Insufficient permissions' });
    next();
  };
}

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function sendEmail(to, subject, html) {
  if (!resend) { console.log('[EMAIL MOCK] To:', to, 'Subject:', subject); return true; }
  try {
    await resend.emails.send({ from: EMAIL_FROM, to, subject, html });
    return true;
  } catch (err) { console.error('Email send error:', err.message); return false; }
}

async function createVerificationCode(userId, purpose) {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await pool.query('DELETE FROM verification_codes WHERE user_id = $1 AND purpose = $2 AND used = 0', [userId, purpose]);
  await pool.query(
    'INSERT INTO verification_codes (id, user_id, code, purpose, expires_at, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
    [uuidv4(), userId, code, purpose, expiresAt, now()]
  );
  return code;
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/register', async (req, res) => {
  const { name, email, password, role = 'patient', phone, language = 'en' } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  if (!['patient', 'professional'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Invalid email' });
  if (String(password).length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  try {
    const { rows: existing } = await pool.query('SELECT id FROM users WHERE email = $1', [String(email).toLowerCase()]);
    if (existing.length > 0) return res.status(409).json({ error: 'Email already registered' });
    const id = uuidv4();
    const password_hash = await bcrypt.hash(String(password), 10);
    const verified = resend ? 0 : 1;
    await pool.query(
      'INSERT INTO users (id, email, password_hash, name, role, phone, language, verified, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [id, String(email).toLowerCase(), password_hash, String(name).trim(), role, phone || null, language || 'en', verified, now()]
    );
    if (resend) {
      const code = await createVerificationCode(id, 'verify_email');
      const verifyUrl = APP_URL + '/verify.html?code=' + code + '&email=' + encodeURIComponent(String(email).toLowerCase());
      await sendEmail(
        String(email).toLowerCase(),
        'Verify your Ruhuka account',
        '<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;"><h2 style="color:#1a9a82;">Welcome to Ruhuka</h2><p>Hi ' + String(name).trim() + ',</p><p>Your verification code is:</p><div style="font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;padding:20px;background:#f0fdf8;border-radius:12px;color:#1a9a82;margin:20px 0;">' + code + '</div><p style="color:#666;font-size:13px;">This code expires in 15 minutes. Or click the link below:</p><a href="' + verifyUrl + '" style="display:inline-block;padding:12px 24px;background:#1a9a82;color:#fff;text-decoration:none;border-radius:8px;margin-top:8px;">Verify Email</a><p style="color:#999;font-size:12px;margin-top:24px;">If you did not create an account, ignore this email.</p></div>'
      );
    }
    const { rows } = await pool.query(`SELECT ${PUB} FROM users WHERE id = $1`, [id]);
    res.status(201).json({ user: rows[0], token: sign(rows[0]), verificationRequired: verified === 0 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [String(email).toLowerCase()]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.verified) {
      return res.status(403).json({ error: 'Email not verified', needsVerification: true, email: user.email });
    }
    const pub = { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, language: user.language, avatar: user.avatar, assigned_professional_id: user.assigned_professional_id, assigned_professional_name: user.assigned_professional_name, verified: user.verified, created_at: user.created_at };
    res.json({ user: pub, token: sign(pub) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/me', authRequired, async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT ${PUB} FROM users WHERE id = $1`, [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.patch('/api/me', authRequired, async (req, res) => {
  try {
    const { name, phone, avatar, language } = req.body;
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    const n = name != null && String(name).trim() ? String(name).trim() : user.name;
    const p = phone !== undefined ? String(phone).trim() : user.phone;
    const a = avatar !== undefined ? avatar : user.avatar;
    const l = language != null ? language : user.language;
    await pool.query('UPDATE users SET name = $1, phone = $2, avatar = $3, language = $4 WHERE id = $5', [n, p || null, a || null, l, req.user.id]);
    const { rows: updated } = await pool.query(`SELECT ${PUB} FROM users WHERE id = $1`, [req.user.id]);
    res.json(updated[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/verify-email', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Missing email or code' });
  try {
    const { rows: users } = await pool.query('SELECT id FROM users WHERE email = $1', [String(email).toLowerCase()]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const { rows: records } = await pool.query(
      'SELECT id FROM verification_codes WHERE user_id = $1 AND code = $2 AND purpose = $3 AND used = 0 AND expires_at > $4',
      [users[0].id, String(code), 'verify_email', now()]
    );
    if (records.length === 0) return res.status(400).json({ error: 'Invalid or expired code' });
    await pool.query('UPDATE users SET verified = 1 WHERE id = $1', [users[0].id]);
    await pool.query('UPDATE verification_codes SET used = 1 WHERE id = $1', [records[0].id]);
    const { rows: full } = await pool.query('SELECT * FROM users WHERE id = $1', [users[0].id]);
    const u = full[0];
    const pub = { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, language: u.language, avatar: u.avatar, assigned_professional_id: u.assigned_professional_id, assigned_professional_name: u.assigned_professional_name, verified: 1, created_at: u.created_at };
    res.json({ user: pub, token: sign(pub) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/send-verification', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Missing email' });
  try {
    const { rows } = await pool.query('SELECT id, verified FROM users WHERE email = $1', [String(email).toLowerCase()]);
    const user = rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.verified) return res.status(400).json({ error: 'Email already verified' });
    const code = await createVerificationCode(user.id, 'verify_email');
    const verifyUrl = APP_URL + '/verify.html?code=' + code + '&email=' + encodeURIComponent(String(email).toLowerCase());
    await sendEmail(
      String(email).toLowerCase(),
      'Verify your Ruhuka account',
      '<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;"><h2 style="color:#1a9a82;">Verify your email</h2><p>Your verification code is:</p><div style="font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;padding:20px;background:#f0fdf8;border-radius:12px;color:#1a9a82;margin:20px 0;">' + code + '</div><p style="color:#666;font-size:13px;">This code expires in 15 minutes.</p><a href="' + verifyUrl + '" style="display:inline-block;padding:12px 24px;background:#1a9a82;color:#fff;text-decoration:none;border-radius:8px;">Verify Email</a></div>'
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Missing email' });
  try {
    const { rows } = await pool.query('SELECT id FROM users WHERE email = $1', [String(email).toLowerCase()]);
    const user = rows[0];
    if (!user) return res.json({ ok: true });
    const code = await createVerificationCode(user.id, 'reset_password');
    await sendEmail(
      String(email).toLowerCase(),
      'Reset your Ruhuka password',
      '<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;"><h2 style="color:#1a9a82;">Password Reset</h2><p>Your password reset code is:</p><div style="font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;padding:20px;background:#f0fdf8;border-radius:12px;color:#1a9a82;margin:20px 0;">' + code + '</div><p style="color:#666;font-size:13px;">This code expires in 15 minutes. If you did not request this, ignore this email.</p></div>'
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/reset-password', async (req, res) => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) return res.status(400).json({ error: 'Missing fields' });
  if (String(newPassword).length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  try {
    const { rows: users } = await pool.query('SELECT id FROM users WHERE email = $1', [String(email).toLowerCase()]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const { rows: records } = await pool.query(
      'SELECT id FROM verification_codes WHERE user_id = $1 AND code = $2 AND purpose = $3 AND used = 0 AND expires_at > $4',
      [users[0].id, String(code), 'reset_password', now()]
    );
    if (records.length === 0) return res.status(400).json({ error: 'Invalid or expired code' });
    const hash = await bcrypt.hash(String(newPassword), 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, users[0].id]);
    await pool.query('UPDATE verification_codes SET used = 1 WHERE id = $1', [records[0].id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/assessment', authRequired, requireRole('patient'), async (req, res) => {
  const { answers } = req.body;
  if (!answers || typeof answers !== 'object') return res.status(400).json({ error: 'Missing answers' });
  try {
    const id = uuidv4();
    const q4 = String(answers.q4 || 'no');
    const riskLevel = q4 === 'urgent' ? 'high' : (q4 === 'yes' ? 'moderate' : 'low');
    await pool.query(
      'INSERT INTO assessments (id, patient_id, answers, risk_level, created_at) VALUES ($1, $2, $3, $4, $5)',
      [id, req.user.id, JSON.stringify(answers), riskLevel, now()]
    );

    const { rows: meRows } = await pool.query('SELECT assigned_professional_id FROM users WHERE id = $1', [req.user.id]);
    const me = meRows[0];
    if (!me || !me.assigned_professional_id) {
      const { rows: docRows } = await pool.query(`
        SELECT u.id, u.name, (SELECT COUNT(*) FROM users p WHERE p.assigned_professional_id = u.id) AS patient_count
        FROM users u WHERE u.role = 'professional'
        ORDER BY patient_count ASC LIMIT 1
      `);
      const docWithFewest = docRows[0];
      if (docWithFewest) {
        await pool.query('UPDATE users SET assigned_professional_id = $1, assigned_professional_name = $2 WHERE id = $3', [docWithFewest.id, docWithFewest.name, req.user.id]);
        await pool.query(
          'INSERT INTO patient_notifications (id, patient_id, title, message, created_at) VALUES ($1, $2, $3, $4, $5)',
          [uuidv4(), req.user.id, 'You have been matched!', docWithFewest.name + ' has been assigned as your therapist. You can message them from your dashboard.', now()]
        );
      }
    }

    res.status(201).json({ ok: true, riskLevel, matched: false, message: 'Your assessment has been received. A professional will review it and reach out to you soon.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/screening', authRequired, requireRole('patient'), async (req, res) => {
  const { testType, answers, score, severity } = req.body;
  if (!testType || !answers) return res.status(400).json({ error: 'Missing test data' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO screening_results (id, patient_id, test_type, score, severity, answers, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [id, req.user.id, testType, score || 0, severity || 'unknown', JSON.stringify(answers), now()]
    );
    res.status(201).json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/screening/history', authRequired, requireRole('patient'), async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, test_type, score, severity, created_at FROM screening_results WHERE patient_id = $1 ORDER BY created_at DESC LIMIT 20', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/mood', authRequired, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, mood, note, created_at FROM mood_entries WHERE patient_id = $1 ORDER BY created_at DESC LIMIT 60', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/mood', authRequired, requireRole('patient'), async (req, res) => {
  const { mood, note } = req.body;
  if (!mood) return res.status(400).json({ error: 'Missing mood' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO mood_entries (id, patient_id, mood, note, created_at) VALUES ($1, $2, $3, $4, $5)',
      [id, req.user.id, String(mood), note ? String(note) : '', now()]
    );
    res.status(201).json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/journal', authRequired, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, title, content, created_at FROM journal_entries WHERE patient_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/journal', authRequired, requireRole('patient'), async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Missing fields' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO journal_entries (id, patient_id, title, content, created_at) VALUES ($1, $2, $3, $4, $5)',
      [id, req.user.id, String(title).trim(), String(content).trim(), now()]
    );
    res.status(201).json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/patients', authRequired, requireRole('professional'), async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT u.id, u.name, u.email, u.role, u.phone, u.language, u.avatar, u.assigned_professional_id, u.assigned_professional_name, u.created_at,
        (SELECT a.created_at FROM assessments a WHERE a.patient_id = u.id ORDER BY a.created_at DESC LIMIT 1) AS assessment_date,
        (SELECT COUNT(*) FROM journal_entries j WHERE j.patient_id = u.id) AS journal_count,
        (SELECT m.mood FROM mood_entries m WHERE m.patient_id = u.id ORDER BY m.created_at DESC LIMIT 1) AS latest_mood
      FROM users u
      WHERE u.role = 'patient' AND u.assigned_professional_id = $1
      ORDER BY u.created_at DESC
    `, [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/waiting-list', authRequired, requireRole('professional'), async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT u.id, u.name, u.phone, u.avatar, u.created_at,
        (SELECT a.risk_level FROM assessments a WHERE a.patient_id = u.id ORDER BY a.created_at DESC LIMIT 1) AS risk_level,
        (SELECT a.created_at FROM assessments a WHERE a.patient_id = u.id ORDER BY a.created_at DESC LIMIT 1) AS assessment_date
      FROM users u
      WHERE u.role = 'patient' AND u.assigned_professional_id IS NULL
        AND EXISTS (SELECT 1 FROM assessments a WHERE a.patient_id = u.id)
      ORDER BY assessment_date ASC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/patients/:id/accept', authRequired, requireRole('professional'), async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name FROM users WHERE id = $1 AND role = $2', [req.params.id, 'patient']);
    const patient = rows[0];
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    await pool.query('UPDATE users SET assigned_professional_id = $1, assigned_professional_name = $2 WHERE id = $3', [req.user.id, req.user.name, patient.id]);
    await pool.query(
      'INSERT INTO patient_notifications (id, patient_id, title, message, created_at) VALUES ($1, $2, $3, $4, $5)',
      [uuidv4(), patient.id, 'You have a therapist', req.user.name + ' has accepted your assessment and will reach out to you soon.', now()]
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/therapist', authRequired, requireRole('patient'), async (req, res) => {
  try {
    const { rows: meRows } = await pool.query('SELECT assigned_professional_id FROM users WHERE id = $1', [req.user.id]);
    const me = meRows[0];
    if (!me || !me.assigned_professional_id) return res.json({ assigned: false });
    const { rows } = await pool.query(`SELECT ${PUB} FROM users WHERE id = $1`, [me.assigned_professional_id]);
    res.json(rows[0] ? { assigned: true, professional: rows[0] } : { assigned: false });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/session-request', authRequired, requireRole('patient'), async (req, res) => {
  const { message } = req.body;
  try {
    const { rows: meRows } = await pool.query('SELECT name, assigned_professional_id FROM users WHERE id = $1', [req.user.id]);
    const me = meRows[0];
    if (!me || !me.assigned_professional_id) return res.status(400).json({ error: 'No therapist assigned yet' });
    const text = message ? String(message).trim() : '';
    if (!text) return res.status(400).json({ error: 'Message cannot be empty' });
    await pool.query(
      'INSERT INTO messages (id, patient_id, professional_id, sender_id, sender_role, content, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [uuidv4(), req.user.id, me.assigned_professional_id, req.user.id, 'patient', text, now()]
    );
    await pool.query(
      'INSERT INTO notifications (id, professional_id, patient_id, patient_name, risk_level, message, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [uuidv4(), me.assigned_professional_id, req.user.id, me.name, null, 'New message from ' + me.name, now()]
    );
    res.status(201).json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/message-reply', authRequired, requireRole('professional'), async (req, res) => {
  const { patientId, content } = req.body;
  if (!patientId || !content) return res.status(400).json({ error: 'Missing patientId or content' });
  const text = String(content).trim();
  if (!text) return res.status(400).json({ error: 'Message cannot be empty' });
  try {
    const { rows } = await pool.query('SELECT id, name FROM users WHERE id = $1 AND assigned_professional_id = $2', [patientId, req.user.id]);
    const patient = rows[0];
    if (!patient) return res.status(404).json({ error: 'Patient not found or not assigned to you' });
    await pool.query(
      'INSERT INTO messages (id, patient_id, professional_id, sender_id, sender_role, content, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [uuidv4(), patient.id, req.user.id, req.user.id, 'professional', text, now()]
    );
    await pool.query(
      'INSERT INTO patient_notifications (id, patient_id, title, message, created_at) VALUES ($1, $2, $3, $4, $5)',
      [uuidv4(), patient.id, 'Message from ' + req.user.name, text, now()]
    );
    res.status(201).json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/messages/self', authRequired, requireRole('patient'), async (req, res) => {
  try {
    const { rows: meRows } = await pool.query('SELECT assigned_professional_id FROM users WHERE id = $1', [req.user.id]);
    const me = meRows[0];
    if (!me || !me.assigned_professional_id) return res.json([]);
    const { rows } = await pool.query('SELECT id, sender_id, sender_role, content, read, created_at FROM messages WHERE patient_id = $1 AND professional_id = $2 ORDER BY created_at ASC', [req.user.id, me.assigned_professional_id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/messages/:patientId', authRequired, async (req, res) => {
  const pid = req.params.patientId;
  try {
    let rows;
    if (req.user.role === 'professional') {
      const result = await pool.query('SELECT id, sender_id, sender_role, content, read, created_at FROM messages WHERE patient_id = $1 AND professional_id = $2 ORDER BY created_at ASC', [pid, req.user.id]);
      rows = result.rows;
    } else {
      const { rows: meRows } = await pool.query('SELECT assigned_professional_id FROM users WHERE id = $1', [req.user.id]);
      const me = meRows[0];
      if (!me || !me.assigned_professional_id) return res.json([]);
      const result = await pool.query('SELECT id, sender_id, sender_role, content, read, created_at FROM messages WHERE patient_id = $1 AND professional_id = $2 ORDER BY created_at ASC', [req.user.id, me.assigned_professional_id]);
      rows = result.rows;
    }
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/conversations', authRequired, requireRole('professional'), async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT m.patient_id, u.name as patient_name, u.avatar,
        (SELECT content FROM messages WHERE patient_id = m.patient_id AND professional_id = $1 ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages WHERE patient_id = m.patient_id AND professional_id = $1 ORDER BY created_at DESC LIMIT 1) as last_at,
        (SELECT COUNT(*) FROM messages WHERE patient_id = m.patient_id AND professional_id = $1 AND sender_role = 'patient' AND read = 0) as unread
      FROM (SELECT DISTINCT patient_id FROM messages WHERE professional_id = $1) m
      JOIN users u ON u.id = m.patient_id
      ORDER BY last_at DESC
    `, [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/messages/:patientId/read', authRequired, requireRole('professional'), async (req, res) => {
  try {
    await pool.query('UPDATE messages SET read = 1 WHERE patient_id = $1 AND professional_id = $2 AND sender_role = $3', [req.params.patientId, req.user.id, 'patient']);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/my-notifications', authRequired, requireRole('patient'), async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, title, message, read, created_at FROM patient_notifications WHERE patient_id = $1 ORDER BY created_at DESC LIMIT 30', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/my-notifications/:id/read', authRequired, requireRole('patient'), async (req, res) => {
  try {
    await pool.query('UPDATE patient_notifications SET read = 1 WHERE id = $1 AND patient_id = $2', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/notifications', authRequired, requireRole('professional'), async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, patient_id, patient_name, risk_level, message, read, created_at FROM notifications WHERE professional_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/notifications/:id/read', authRequired, requireRole('professional'), async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET read = 1 WHERE id = $1 AND professional_id = $2', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/admin/verify-email', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Missing email' });
  try {
    const { rows } = await pool.query('SELECT id, verified FROM users WHERE email = $1', [String(email).toLowerCase()]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    await pool.query('UPDATE users SET verified = 1 WHERE id = $1', [rows[0].id]);
    const { rows: full } = await pool.query('SELECT * FROM users WHERE id = $1', [rows[0].id]);
    const u = full[0];
    const pub = { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, language: u.language, avatar: u.avatar, assigned_professional_id: u.assigned_professional_id, assigned_professional_name: u.assigned_professional_name, verified: 1, created_at: u.created_at };
    res.json({ user: pub, token: sign(pub) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/crisis-resources', (req, res) => {
  res.json({
    emergency: '112',
    hotlines: [
      { name: 'Rwanda Mental Health Line', phone: '0788 198 198', hours: '24/7' },
      { name: 'Befrienders Rwanda', phone: '+250 788 364 364', hours: '24/7' },
      { name: 'Rwanda Red Cross', phone: '114', hours: '24/7' },
      { name: 'Butabika Hospital (Uganda)', phone: '+256 414 271 684', hours: '24/7' },
      { name: 'Befrienders Kenya', phone: '+254 722 178 177', hours: '24/7' }
    ]
  });
});

app.post('/api/partnership', async (req, res) => {
  const { type, name, email, phone, organization, message } = req.body;
  if (!type || !name || !email) return res.status(400).json({ error: 'Please provide a type, your name and email.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) return res.status(400).json({ error: 'Invalid email address' });
  if (!['career', 'investor', 'sponsorship'].includes(type)) return res.status(400).json({ error: 'Invalid inquiry type' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO partnerships (id, type, name, email, phone, organization, message, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [id, type, String(name).trim(), String(email).toLowerCase().trim(), phone ? String(phone).trim() : null, organization ? String(organization).trim() : null, message ? String(message).trim() : null, now()]
    );
    res.status(201).json({ ok: true, id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

(async () => {
  await initDB();
  await seedDefaultTherapist();
  app.listen(PORT, () => {
    console.log(`Ruhuka running on port ${PORT}`);
  });
})();
