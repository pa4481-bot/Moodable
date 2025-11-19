// server.js
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve static files from the project root
app.use(express.static(path.join(__dirname)));

// ----------------------
// MongoDB Atlas Connection
// ----------------------
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch(err => console.error("❌ MongoDB connection error:", err));


// ----------------------
// User Schema & Model
// ----------------------
const userSchema = new mongoose.Schema({
  username: {
      type: String,
      required: true,
      unique: true,
      trim: true
  },
  email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
  },
  password: {
      type: String,
      required: true
  },
  createdAt: {
      type: Date,
      default: Date.now
  }
});

const User = mongoose.model('User', userSchema);


// ----------------------
// ROUTES
// ----------------------

// Serve homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Explicit static file routes
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login.html', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/signup.html', (req, res) => res.sendFile(path.join(__dirname, 'signup.html')));
app.get('/mooddata.html', (req, res) => res.sendFile(path.join(__dirname, 'mooddata.html')));


// ----------------------
// Signup Endpoint
// ----------------------
app.post('/signup', async (req, res) => {
  try {
      const { username, email, password } = req.body;

      const existingUser = await User.findOne({
          $or: [{ email }, { username }]
      });

      if (existingUser) {
          return res.json({
              success: false,
              message: 'User with this email or username already exists'
          });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = new User({
          username,
          email,
          password: hashedPassword
      });

      await newUser.save();

      res.json({
          success: true,
          message: 'User created successfully! Please login.'
      });

  } catch (error) {
      console.error('Signup error:', error);
      res.json({
          success: false,
          message: 'An error occurred during signup'
      });
  }
});


// ----------------------
// Login Endpoint
// ----------------------
app.post('/login', async (req, res) => {
  try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
          return res.json({
              success: false,
              message: 'Invalid email or password'
          });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
          return res.json({
              success: false,
              message: 'Invalid email or password'
          });
      }

      res.json({
          success: true,
          message: 'Login successful!',
          token: 'user-authenticated', // placeholder token
          username: user.username,
          email: user.email
      });

  } catch (error) {
      console.error('Login error:', error);
      res.json({
          success: false,
          message: 'An error occurred during login'
      });
  }
});


// ----------------------
// Start Server
// ----------------------
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
