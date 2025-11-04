// routes/lessons.js
const express = require("express");
const router = express.Router();
const db = require("../database");

// GET a single lesson by course_id and lesson_id
router.get("/:lesson_id", (req, res) => {
  console.log("Params:", req.params);
  const { lesson_id } = req.params;

  db.get(`SELECT * FROM lessons WHERE id = ?`, [lesson_id], (err, lesson) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!lesson)
      return res.status(404).json({ error: "Lesson tidak ditemukan" });
    res.json(lesson);
  });
});

// GET lessons by course, with user progress
router.get("/course/:course_id/user/:user_id", (req, res) => {
  const { course_id, user_id } = req.params;

  db.all(
    `SELECT * FROM lessons WHERE course_id = ? ORDER BY sequence`,
    [course_id],
    (err, lessons) => {
      if (err) return res.status(500).json({ error: err.message });

      db.all(
        `SELECT lesson_id FROM user_lessons WHERE user_id = ?`,
        [user_id],
        (err2, completed) => {
          if (err2) return res.status(500).json({ error: err2.message });

          const completedIds = completed.map((c) => c.lesson_id);

          // Set locked/unlocked
          const lessonsWithLock = lessons.map((l, idx) => {
            if (idx === 0)
              return {
                ...l,
                locked: false,
                completed: completedIds.includes(l.id),
              };
            const prev = lessons[idx - 1];
            const unlocked = completedIds.includes(prev.id);
            return {
              ...l,
              locked: !unlocked,
              completed: completedIds.includes(l.id),
            };
          });

          res.json(lessonsWithLock);
        }
      );
    }
  );
});

// POST mark lesson completed
router.post("/:lesson_id/complete", (req, res) => {
  const { lesson_id } = req.params;
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: "User ID wajib diisi" });

  const completed_at = new Date().toISOString();

  db.run(
    `INSERT OR REPLACE INTO user_lessons (user_id, lesson_id, completed_at) VALUES (?,?,?)`,
    [user_id, lesson_id, completed_at],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Lesson ditandai selesai" });
    }
  );
});

module.exports = router;
