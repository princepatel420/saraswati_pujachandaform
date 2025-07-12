const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static("public"));

// Database setup
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error("Error opening database", err);
  } else {
    console.log("Connected to SQLite database");
  }
});

// Create table if not exists
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS chanda (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      date TEXT,
      amount INTEGER
    )
  `);
});

// Get all entries
app.get("/api/chanda", (req, res) => {
  db.all("SELECT id, name, date, amount FROM chanda", [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error." });
    res.json(rows);
  });
});

// Add new entry
app.post("/api/chanda", (req, res) => {
  const { name, date, amount } = req.body;
  if (!name || !date || !amount) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  db.run(
    "INSERT INTO chanda (name, date, amount) VALUES (?, ?, ?)",
    [name, date, amount],
    function (err) {
      if (err) return res.status(500).json({ message: "Failed to insert entry." });
      res.status(201).json({ message: "Entry added successfully." });
    }
  );
});

// Delete entry
app.delete("/api/chanda/:id", (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM chanda WHERE id = ?", [id], function (err) {
   
    if (err) return res.status(500).json({ message: "Failed to delete entry." });
    res.json({ message: "Entry deleted successfully." });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});