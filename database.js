// database.js
const Database = require("better-sqlite3");

let db;
try {
  db = new Database("./ignisia.db", {}); // ✅ argumen kedua adalah object, bisa kosong
  console.log("Database terhubung.");
} catch (err) {
  console.error("Gagal membuka database:", err.message);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      photo_url TEXT
  );

  CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      price REAL,
      created_at TEXT,
      updated_at TEXT
  );

  CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS course_categories (
      course_id INTEGER,
      category_id INTEGER,
      PRIMARY KEY(course_id, category_id)
  );

  CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      subtitle TEXT,
      course_id INTEGER,
      sequence INTEGER,
      content TEXT
  );

  CREATE TABLE IF NOT EXISTS user_courses (
      user_id INTEGER,
      course_id TEXT,
      purchased_at TEXT,
      PRIMARY KEY(user_id, course_id)
  );

  CREATE TABLE IF NOT EXISTS user_lessons (
      user_id INTEGER,
      lesson_id INTEGER,
      completed_at TEXT,
      PRIMARY KEY(user_id, lesson_id)
  );

  CREATE TABLE IF NOT EXISTS workshops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      address TEXT,
      latitude REAL,
      longitude REAL,
      date TEXT
  );

  CREATE TABLE IF NOT EXISTS seminars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      datetime TEXT
  );
`);

module.exports = db;
