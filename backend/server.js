import cors from "cors";
import express from "express";
import pool from "./config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import verifyToken from "./middleware/verifyToken.js";
import "dotenv/config";

const app = express();

// NOTE (Lesson 3.5): the Lesson 3.4 session middleware, MySQL session store,
// and cookie configuration have been REMOVED. This version uses JWT only.

app.use(express.json());

// CORS for local development AND the deployed frontend (CLIENT_URL env var).
// JWT is sent in the Authorization header, so credentials:true is not needed.
const allowedOrigins = ["http://localhost:5173", process.env.CLIENT_URL].filter(Boolean);
app.use(cors({ origin: allowedOrigins }));

// ---------------------------------------------------------------
// Public routes
// ---------------------------------------------------------------
app.get("/", (req, res) => {
  res.json({ message: "Student Registration System API is running!" });
});

// Signup – hash the password, insert into users
app.post("/api/signup", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const passwordHash = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)";
    const [result] = await pool.execute(sql, [email, passwordHash, role || "student"]);
    res.status(201).json({ message: "User registered successfully", userId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Signup failed", error: error.message });
  }
});

// Signin – verify credentials, then SIGN AND RETURN A JWT
app.post("/api/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

    const [rows] = await pool.execute("SELECT user_id, email, password_hash, role FROM users WHERE email = ?", [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user.user_id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );
    res.json({ message: "Signin successful", token, user: { userId: user.user_id, email: user.email, role: user.role } });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ message: "Signin failed" });
  }
});

// Profile – decoded JWT claims are available as req.user
app.get("/api/profile", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// Logout – JWT is stateless: the client removes the token.
// (Server-side revocation would require an additional strategy, e.g. a blocklist.)
app.post("/api/logout", (req, res) => {
  res.json({ message: "Logout successful" });
});

// ---------------------------------------------------------------
// Protected routes (require a valid Bearer token)
// ---------------------------------------------------------------
app.get("/api/students", verifyToken, async (req, res) => {
  try {
    // Role-based authorization: admins see all students, students only their own profile.
    if (req.user.role === "admin") {
      const [rows] = await pool.execute("SELECT * FROM students");
      return res.json(rows);
    }
    const [rows] = await pool.execute("SELECT * FROM students WHERE user_id = ?", [req.user.userId]);
    res.json(rows);
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ message: "Unable to retrieve students" });
  }
});

app.post("/api/students", verifyToken, async (req, res) => {
  try {
    const { user_id, first_name, last_name, phone, address } = req.body;
    const sql = "INSERT INTO students (user_id, first_name, last_name, phone, address) VALUES (?, ?, ?, ?, ?)";
    const [result] = await pool.execute(sql, [user_id, first_name, last_name, phone, address]);
    res.status(201).json({ message: "Student registered successfully", studentId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Student registration failed", error: error.message });
  }
});

// Search by ID (declared after fixed-path routes)
app.get("/api/students/:id", verifyToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Student ID must be a positive integer" });
    }
    const [rows] = await pool.execute("SELECT * FROM students WHERE student_id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Student not found" });

    if (req.user.role !== "admin" && rows[0].user_id !== req.user.userId) {
      return res.status(403).json({ message: "You may only access your own profile" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Get student error:", error);
    res.status(500).json({ message: "Unable to retrieve student" });
  }
});

app.get("/api/courses", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM courses");
    res.json(rows);
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).json({ message: "Unable to retrieve courses" });
  }
});

app.post("/api/courses", verifyToken, async (req, res) => {
  try {
    const { course_code, course_name, description } = req.body;
    const sql = "INSERT INTO courses (course_code, course_name, description) VALUES (?, ?, ?)";
    const [result] = await pool.execute(sql, [course_code, course_name, description]);
    res.status(201).json({ message: "Course created successfully", courseId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Course creation failed", error: error.message });
  }
});

app.get("/api/enrollments", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM enrollments");
    res.json(rows);
  } catch (error) {
    console.error("Get enrollments error:", error);
    res.status(500).json({ message: "Unable to retrieve enrollments" });
  }
});

app.post("/api/enrollments", verifyToken, async (req, res) => {
  try {
    const { student_id, course_id, enrollment_date } = req.body;
    const sql = "INSERT INTO enrollments (student_id, course_id, enrollment_date) VALUES (?, ?, ?)";
    const [result] = await pool.execute(sql, [student_id, course_id, enrollment_date]);
    res.status(201).json({ message: "Student enrolled successfully", enrollmentId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Enrollment failed", error: error.message });
  }
});

// Handle incorrect URLs
app.use((req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

// Start the server – bind to 0.0.0.0 and process.env.PORT for Render
const PORT = process.env.PORT || 5050;
app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
