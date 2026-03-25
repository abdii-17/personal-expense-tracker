const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

console.log('🚀 Starting server...');

// MongoDB Connection
const MONGODB_URI = 'mongodb+srv://appuser:pass123@cluster0.oaftzb5.mongodb.net/expense-tracker';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err.message));

// User Model - NO pre-save hook
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

// Transaction Model
const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true },
  originalAmount: { type: Number },
  originalCurrency: { type: String, default: 'ETB' },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  date: { type: Date, default: Date.now }
});
const Transaction = mongoose.model('Transaction', transactionSchema);

// Authentication middleware
const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const decoded = jwt.verify(token, 'your_jwt_secret');
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ============ AUTH ROUTES ============

// Register - with manual password hashing
app.post('/api/auth/register', async (req, res) => {
  console.log('📝 Register:', req.body.email);
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists' });

    // Hash password manually
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ userId: user._id }, 'your_jwt_secret', { expiresIn: '7d' });
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  console.log('🔑 Login:', req.body.email);
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, 'your_jwt_secret', { expiresIn: '7d' });
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Forgot Password
app.post('/api/auth/forgot-password', async (req, res) => {
  console.log('📧 Forgot password:', req.body.email);
  res.json({ message: 'Password reset email sent (simulated)' });
});

// Reset Password
app.post('/api/auth/reset-password/:token', async (req, res) => {
  res.json({ message: 'Password reset successfully' });
});

// ============ EXCHANGE RATES ============
app.get('/api/exchange-rates', async (req, res) => {
  res.json({ ETB: 55, USD: 1, EUR: 0.92 });
});

// ============ TRANSACTION ROUTES ============

app.get('/api/transactions', authenticate, async (req, res) => {
  const transactions = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
  res.json(transactions);
});

app.post('/api/transactions', authenticate, async (req, res) => {
  console.log('📊 Add transaction:', req.body);
  const transaction = new Transaction({ ...req.body, userId: req.userId });
  await transaction.save();
  res.json(transaction);
});

app.delete('/api/transactions/:id', authenticate, async (req, res) => {
  await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  res.json({ message: 'Deleted' });
});

app.get('/', (req, res) => {
  res.send('Expense Tracker API Running');
});

app.listen(5000, () => {
  console.log('✅ Server running on http://localhost:5000');
  console.log('Available endpoints:');
  console.log('  POST /api/auth/register');
  console.log('  POST /api/auth/login');
  console.log('  GET  /api/transactions');
  console.log('  POST /api/transactions');
  console.log('  DELETE /api/transactions/:id');
});