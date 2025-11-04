// database.js
const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./ignisia.db", (err) => {
  if (err) console.error("Gagal membuka database:", err.message);
  else console.log("Database terhubung.");
});

db.serialize(() => {
  // Users
  db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      photo_url TEXT
  )`);

  // Courses
  db.run(`CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      price REAL,
      created_at TEXT,
      updated_at TEXT
  )`);

  // Categories
  db.run(`CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS course_categories (
      course_id INTEGER,
      category_id INTEGER,
      PRIMARY KEY(course_id, category_id)
  )`);

  // Lessons
  db.run(`CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      subtitle TEXT,
      course_id INTEGER,
      sequence INTEGER,
      content TEXT
  )`);

  // User courses (pembelian)
  db.run(`CREATE TABLE IF NOT EXISTS user_courses (
      user_id INTEGER,
      course_id TEXT,
      purchased_at TEXT,
      PRIMARY KEY(user_id, course_id)
  )`);

  // User lesson progress
  db.run(`CREATE TABLE IF NOT EXISTS user_lessons (
      user_id INTEGER,
      lesson_id INTEGER,
      completed_at TEXT,
      PRIMARY KEY(user_id, lesson_id)
  )`);

  // Workshops
  db.run(`CREATE TABLE IF NOT EXISTS workshops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      address TEXT,
      latitude REAL,
      longitude REAL,
      date TEXT
  )`);

  // Seminars
  db.run(`CREATE TABLE IF NOT EXISTS seminars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      datetime TEXT
  )`);
});

module.exports = db;
