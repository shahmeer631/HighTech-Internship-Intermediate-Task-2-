const sqlite3 = require('sqlite3').verbose();
const path = require('path');

let db;

const initializeDatabase = async () => {
  return new Promise((resolve, reject) => {
    const dbPath = path.resolve(process.env.DB_PATH || './blog.db');
    
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
        reject(err);
        return;
      }
      
      console.log('Connected to SQLite database');
      
      // Create tables
      db.serialize(() => {
        // Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
          if (err) {
            console.error('Error creating users table:', err.message);
            reject(err);
            return;
          }
        });

        // Posts table
        db.run(`CREATE TABLE IF NOT EXISTS posts (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          author_id TEXT NOT NULL,
          author_username TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (author_id) REFERENCES users (id)
        )`, (err) => {
          if (err) {
            console.error('Error creating posts table:', err.message);
            reject(err);
            return;
          }
        });

        // Create indexes for better performance
        db.run(`CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id)`, (err) => {
          if (err) console.error('Error creating author_id index:', err.message);
        });
        
        db.run(`CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at)`, (err) => {
          if (err) console.error('Error creating created_at index:', err.message);
        });

        // Insert default admin user if not exists
        const bcrypt = require('bcryptjs');
        const { v4: uuidv4 } = require('uuid');
        
        bcrypt.hash('admin123', 10).then(hashedPassword => {
          const adminId = uuidv4();
          db.run(`INSERT OR IGNORE INTO users (id, username, email, password) VALUES (?, ?, ?, ?)`, 
            [adminId, 'admin', 'admin@blog.com', hashedPassword], (err) => {
              if (err) {
                console.error('Error inserting admin user:', err.message);
              } else {
                console.log('Default admin user created (username: admin, password: admin123)');
              }
            });
        });

        resolve();
      });
    });
  });
};

const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
};

const closeDatabase = () => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('Database connection closed');
      }
    });
  }
};

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase
};
