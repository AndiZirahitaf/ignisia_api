// server.js
const express = require("express");
const app = express();
const db = require("./database");

app.use(express.json());

// Import routes
const courseRoutes = require("./routes/courses");
const lessonRoutes = require("./routes/lessons");
const userRoutes = require("./routes/users");
const workshopRoutes = require("./routes/workshops");
const seminarRoutes = require("./routes/seminars");
const categoryRoutes = require("./routes/categories");

app.use("/api/courses", courseRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/users", userRoutes);
app.use("/api/workshops", workshopRoutes);
app.use("/api/seminars", seminarRoutes);
app.use("/api/categories", categoryRoutes);

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`Server berjalan di http://192.168.0.111:${PORT}`)
);
