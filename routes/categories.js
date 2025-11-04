const express = require("express");
const router = express.Router();
const db = require("../database");

// GET all categories
router.get("/", (req, res) => {
  db.all("SELECT * FROM categories", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET categories for a course
router.get("/:id/categories", (req, res) => {
  const { id } = req.params;
  db.all(
    `SELECT c.* FROM categories c
     JOIN course_categories cc ON c.id = cc.category_id
     WHERE cc.course_id = ?`,
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

module.exports = router;
