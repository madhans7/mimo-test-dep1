require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const multer = require("multer");
const { PDFDocument } = require("pdf-lib");
const { v4: uuidv4 } = require("uuid");
const axios = require("axios");

// ✅ NEW IMPORTS
const libre = require("libreoffice-convert");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { promisify } = require("util");

const libreConvert = promisify(libre.convert);

// ================= CASHFREE =================
const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID;
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const CASHFREE_BASE_URL = "https://sandbox.cashfree.com/pg";
const API_VERSION = "2025-01-01";

const cashfreeHeaders = {
  "Content-Type": "application/json",
  "x-client-id": CASHFREE_APP_ID,
  "x-client-secret": CASHFREE_SECRET_KEY,
  "x-api-version": API_VERSION,
};

const app = express();
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));
app.use(cors());

const upload = multer({ storage: multer.memoryStorage() });

let db = null;
const SECRET_KEY = process.env.JWT_SECRET || "MY_SECRET_KEY";

// ================= PAGE COUNT FUNCTION =================
const getPageCount = async (file) => {
  try {
    // ✅ If PDF → direct
    if (file.mimetype === "application/pdf") {
      const pdfDoc = await PDFDocument.load(file.buffer, { ignoreEncryption: true });
      return pdfDoc.getPageCount();
    }

    // ✅ Convert any file → PDF
    const ext = file.originalname.split(".").pop();
    const tempInput = path.join(os.tmpdir(), `${Date.now()}.${ext}`);
    const tempOutput = path.join(os.tmpdir(), `${Date.now()}.pdf`);

    fs.writeFileSync(tempInput, file.buffer);

    const pdfBuf = await libreConvert(fs.readFileSync(tempInput), ".pdf", undefined);
    fs.writeFileSync(tempOutput, pdfBuf);

    const pdfDoc = await PDFDocument.load(pdfBuf);
    const pages = pdfDoc.getPageCount();

    // cleanup
    fs.unlinkSync(tempInput);
    fs.unlinkSync(tempOutput);

    return pages;
  } catch (err) {
    console.warn("Conversion failed, defaulting to 1 page:", err.message);
    return 1;
  }
};

// ================= DB =================
const initializeDB = async () => {
  db = await open({ filename: "mimo.db", driver: sqlite3.Database });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS user (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      password TEXT,
      email TEXT,
      mobileNumber TEXT
    );
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      file_name TEXT,
      file_data BLOB,
      status TEXT,
      page_count INTEGER,
      order_id TEXT,
      token TEXT
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      order_id TEXT,
      amount REAL,
      status TEXT
    );
  `);
};

// ================= AUTH =================
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).send("Token missing");

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).send("Invalid token");
    req.user = user;
    next();
  });
};

// ================= REGISTER =================
app.post("/register", async (req, res) => {
  try {
    const { username, password, email, mobileNumber } = req.body;

    if (!username || !password || !email || !mobileNumber)
      return res.status(400).send("All fields are required");

    const existing = await db.get(`SELECT * FROM user WHERE username=?`, [username]);
    if (existing) return res.status(400).send("User already exists");

    const hashed = await bcrypt.hash(password, 10);

    await db.run(
      `INSERT INTO user VALUES (?, ?, ?, ?, ?)`,
      [uuidv4(), username, hashed, email, mobileNumber]
    );

    res.send("User created successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Registration failed");
  }
});

// ================= LOGIN =================
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await db.get(`SELECT * FROM user WHERE username=?`, [username]);
    if (!user) return res.status(400).send("User not found");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).send("Wrong password");

    const token = jwt.sign({ userId: user.id }, SECRET_KEY);
    res.json({ jwtToken: token });
  } catch (err) {
    console.error(err);
    res.status(500).send("Login failed");
  }
});

// ================= UPLOAD =================
app.post("/upload", authenticateToken, upload.array("files"), async (req, res) => {
  try {
    const userId = req.user.userId;
    let totalPages = 0;

    // delete old pending
    await db.run(
      `DELETE FROM files WHERE user_id=? AND status='pending'`,
      [userId]
    );

    for (let file of req.files) {
      // ✅ ONLY CHANGE HERE
      let pages = await getPageCount(file);

      totalPages += pages;

      await db.run(
        `INSERT INTO files (user_id, file_name, file_data, status, page_count)
         VALUES (?, ?, ?, 'pending', ?)`,
        [userId, file.originalname, file.buffer, pages]
      );
    }

    const amount = Number((totalPages * 2.3).toFixed(2));
    console.log(`Upload: ${totalPages} pages = ₹${amount}`);

    res.json({ totalPages, amount });
  } catch (err) {
    console.error(err);
    res.status(500).send("Upload failed");
  }
});

// ================= CREATE ORDER =================
app.post("/create-order", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await db.get(`SELECT * FROM user WHERE id=?`, [userId]);
    if (!user) return res.status(400).send("User not found");

    const files = await db.all(
      `SELECT * FROM files WHERE user_id=? AND status='pending'`,
      [userId]
    );

    if (files.length === 0)
      return res.status(400).send("No pending files");

    let amount = files.reduce((sum, f) => sum + f.page_count * 2.3, 0);
    amount = Number(amount.toFixed(2));

    const orderId = "order_" + Date.now();

    const response = await axios.post(
      `${CASHFREE_BASE_URL}/orders`,
      {
        order_id: orderId,
        order_amount: amount,
        order_currency: "INR",
        customer_details: {
          customer_id: userId,
          customer_email: user.email,
          customer_phone: user.mobileNumber,
        },
      },
      { headers: cashfreeHeaders }
    );

    await db.run(
      `INSERT INTO transactions VALUES (?, ?, ?, ?, 'pending')`,
      [uuidv4(), userId, orderId, amount]
    );

    await db.run(
      `UPDATE files SET order_id=? WHERE user_id=? AND status='pending'`,
      [orderId, userId]
    );

    res.json({
      orderId,
      paymentSessionId: response.data.payment_session_id,
      amount,
    });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send("Order creation failed");
  }
});

// ================= VERIFY =================
const generateToken = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

app.post("/verify", authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.body;

    const response = await axios.get(
      `${CASHFREE_BASE_URL}/orders/${orderId}`,
      { headers: cashfreeHeaders }
    );

    if (response.data.order_status === "PAID") {
      const token = generateToken();

      await db.run(
        `UPDATE files SET status='paid', token=? WHERE order_id=?`,
        [token, orderId]
      );

      await db.run(
        `UPDATE transactions SET status='paid' WHERE order_id=?`,
        [orderId]
      );

      return res.json({ success: true, token });
    }

    res.json({ success: false });
  } catch (err) {
    console.error(err);
    res.status(500).send("Verification failed");
  }
});

// ================= PRINT =================
app.get("/print/:token", async (req, res) => {
  try {
    const files = await db.all(
      `SELECT file_name, page_count FROM files WHERE token=?`,
      [req.params.token]
    );

    if (files.length === 0)
      return res.status(404).send("Invalid token");

    res.json(files);
  } catch (err) {
    console.error(err);
    res.status(500).send("Failed");
  }
});

// ================= START =================
initializeDB().then(() => {
  app.listen(3000, () => {
    console.log("✅ Server running on http://localhost:3000");
  });
});