// routes/courses.js
const express = require("express");
const router = express.Router();
const db = require("../database");

// GET all courses
router.get("/", (req, res) => {
  // Ambil semua course + kategori (gabungkan pakai JOIN)
  const query = `
    SELECT 
      c.id,
      c.title,
      c.description,
      c.price,
      c.created_at,
      c.updated_at,
      c.logo_url,
      GROUP_CONCAT(cat.name) AS categories
    FROM courses c
    LEFT JOIN course_categories cc ON c.id = cc.course_id
    LEFT JOIN categories cat ON cc.category_id = cat.id
    GROUP BY c.id
  `;

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    // Ubah hasil categories jadi array string
    const formatted = rows.map((course) => ({
      ...course,
      categories: course.categories ? course.categories.split(",") : [], // biar jadi array
    }));

    res.json(formatted);
  });
});

// GET course by ID (include lessons + categories)
router.get("/:id", (req, res) => {
  const { id } = req.params;

  // Ambil data course
  db.get(`SELECT * FROM courses WHERE id = ?`, [id], (err, course) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!course)
      return res.status(404).json({ message: "Course tidak ditemukan" });

    // Ambil semua lessons
    db.all(
      `SELECT * FROM lessons WHERE course_id = ?`,
      [id],
      (err, lessons) => {
        if (err) return res.status(500).json({ error: err.message });
        course.lessons = lessons;

        // Ambil semua categories
        db.all(
          `
        SELECT cat.name
        FROM course_categories cc
        JOIN categories cat ON cc.category_id = cat.id
        WHERE cc.course_id = ?
        `,
          [id],
          (err, categories) => {
            if (err) return res.status(500).json({ error: err.message });

            // Ubah hasil kategori jadi array string
            course.categories = categories.map((c) => c.name);

            // Kirim hasil lengkap
            res.json(course);
          }
        );
      }
    );
  });
});

// POST purchase course
router.post("/:id/purchase", (req, res) => {
  const { user_id } = req.body;
  const course_id = req.params.id;
  const purchased_at = new Date().toISOString();

  if (!user_id) return res.status(400).json({ error: "User ID wajib diisi" });

  db.run(
    `INSERT INTO user_courses (user_id, course_id, purchased_at) VALUES (?, ?, ?)`,
    [user_id, course_id, purchased_at],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Course berhasil dibeli" });
    }
  );
});

// GET courses owned by user
router.get("/owned/:user_id", (req, res) => {
  const user_id = req.params.user_id;
  db.all(
    `SELECT c.* FROM courses c
     JOIN user_courses uc ON uc.course_id = c.id
     WHERE uc.user_id = ?`,
    [user_id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

module.exports = router;
