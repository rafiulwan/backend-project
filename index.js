require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Laporan = require('./models/Laporan');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Security middleware
app.use(helmet());

// Basic rate limiting: 100 requests per 15 minutes per IP
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
}));

// Enable CORS so browser apps / Postman can call the API from localhost
app.use(cors());

// Serve a simple static frontend (optional) from /public
app.use(express.static('public'));

// helper to wrap async route handlers and forward errors
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Koneksi MongoDB
// Koneksi MongoDB (tambahkan opsi connection yang direkomendasikan)
mongoConnect();

async function mongoConnect() {
  try {
    // Gunakan default connection options Mongoose modern
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB terhubung');
  } catch (err) {
    console.error('MongoDB gagal:', err);
  }
}

// Middleware autentikasi JWT
function auth(req, res, next) {
  // Terima header Authorization baik yang berupa raw token atau "Bearer <token>"
  let token = req.header('Authorization') || req.header('authorization');
  if (!token) return res.status(401).json({ error: 'Token tidak ditemukan' });

  if (token.startsWith('Bearer ')) token = token.slice(7).trim();

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Token tidak valid' });
  }
}

// Endpoint root
app.get('/', (req, res) => {
  res.send('API Backend Aktif!');
});

// GET /login - serve a simple login page (also helpful if user visits /login in browser)
const path = require('path');
app.get('/login', (req, res) => {
  const file = path.join(__dirname, 'public', 'login.html');
  res.sendFile(file, (err) => {
    if (err) {
      // fallback: send a short instruction if file not present
      res.type('txt').send('Use POST /login with JSON { "username": "...", "password": "..." }');
    }
  });
});

// Register user
app.post('/register', wrap(async (req, res) => {
  const { username, password } = req.body;
  if (!username || typeof username !== 'string' || username.length < 3) return res.status(400).json({ error: 'Username wajib minimal 3 karakter' });
  if (!password || typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'Password wajib minimal 6 karakter' });

  const exists = await User.findOne({ username });
  if (exists) return res.status(409).json({ error: 'Username sudah terpakai' });

  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashed });
  await user.save();

  res.json({ status: 'User terdaftar' });
}));

// Login user
app.post('/login', wrap(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username dan password wajib' });

  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: 'User tidak ditemukan' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Password salah' });

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ token });
}));

// GET /lapor - instruksi singkat (agar tidak muncul "Cannot GET /lapor")
app.get('/lapor', (req, res) => {
  res.send('Gunakan POST ke /lapor dengan Authorization: Bearer <token> untuk mengirim laporan.');
});

// Kirim laporan (proteksi JWT)
app.post('/lapor', auth, wrap(async (req, res) => {
  const { nama, isi } = req.body;
  if (!nama || typeof nama !== 'string' || nama.length < 1) return res.status(400).json({ error: 'Nama wajib' });
  if (!isi || typeof isi !== 'string' || isi.length < 1) return res.status(400).json({ error: 'Isi wajib' });

  const laporan = new Laporan({ nama, isi });
  await laporan.save();

  res.json({ status: 'Laporan disimpan', laporan });
}));


// Ambil semua laporan (proteksi JWT)
app.get('/laporan', auth, async (req, res) => {
  const semua = await Laporan.find().sort({ waktu: -1 });
  res.json(semua);
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

// handle unhandled rejections
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});