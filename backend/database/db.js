const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "..", "dressaura.db");

const db = new Database(dbPath);

console.log("Dressaura database connected!");
console.log("Database location:", dbPath);

// Users table
db.prepare(`    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`).run();

// Wardrobe table
db.prepare(`    CREATE TABLE IF NOT EXISTS wardrobe (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        image TEXT NOT NULL,
        category TEXT,
        occasion TEXT,
        time TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`).run();

console.log("Dressaura database tables ready!");

module.exports = db;
