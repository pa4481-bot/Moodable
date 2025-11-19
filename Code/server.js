const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());

// MongoDB connection
mongoose
  .connect("mongodb://127.0.0.1:27017/moodable", { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// Define schema
const userSchema = new mongoose.Schema({
  username: String,
  email: { type: String, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);

// --- Signup Route ---
app.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.json({ success: false, message: "All fields are required" });

  try {
    const existing = await User.findOne({ email });
    if (existing)
      return res.json({ success: false, message: "Email already registered" });

    const newUser = new User({ username, email, password });
    await newUser.save();

    res.json({ success: true, message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Registration failed" });
  }
});

// --- Login Route ---
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.json({ success: false, message: "Email and password required" });

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.json({ success: false, message: "No account found with this email" });

    if (user.password !== password)
      return res.json({ success: false, message: "Incorrect password" });

    res.json({ success: true, message: "Login successful", username: user.username });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Login failed" });
  }
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));