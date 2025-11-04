// routes/users.js
const express = require("express");
const router = express.Router();
const db = require("../database");
const bcrypt = require("bcrypt");

// 🔹 GET all users
router.get("/", (req, res) => {
  db.all(`SELECT id, name, email, photo_url FROM users`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 🔹 GET user by ID
router.get("/:id", (req, res) => {
  const { id } = req.params;
  db.get(
    `SELECT id, name, email, photo_url FROM users WHERE id = ?`,
    [id],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row)
        return res.status(404).json({ message: "User tidak ditemukan" });
      res.json(row);
    }
  );
});

// 🔹 POST register (hash password)
router.post("/register", async (req, res) => {
  const { name, email, password, photo_url } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: "Semua field wajib diisi" });

  // cek apakah email sudah ada
  db.get(
    `SELECT * FROM users WHERE email = ?`,
    [email],
    async (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existing)
        return res.status(400).json({ message: "Email sudah terdaftar" });

      try {
        // hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // simpan ke database
        db.run(
          `INSERT INTO users (name, email, password, photo_url) VALUES (?, ?, ?, ?)`,
          [name, email, hashedPassword, photo_url || ""],
          function (err) {
            if (err) return res.status(500).json({ error: err.message });

            res.json({
              message: "Registrasi berhasil",
              user: {
                id: this.lastID,
                name,
                email,
                photo_url: photo_url || "",
              },
            });
          }
        );
      } catch (error) {
        res.status(500).json({ message: "Gagal hash password", error });
      }
    }
  );
});

// 🔹 POST login (bandingkan password hash)
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Email & password wajib diisi" });

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ message: "User tidak ditemukan" });

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "Password salah" });

      res.json({
        message: "Login berhasil",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          photo_url: user.photo_url,
        },
      });
    } catch (error) {
      res.status(500).json({ message: "Gagal memproses login", error });
    }
  });
});

module.exports = router;
