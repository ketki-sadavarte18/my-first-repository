/* ==================================================
   CAREER CANVAS - MySQL Database Connection (db.js)
   Handles database creation, table setup, and pool
   ================================================== */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Database configuration (uses .env values if set, otherwise defaults)
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'career_canvas_db'
};

let pool = null;

/**
 * Initializes the MySQL database and creates required tables
 * automatically when the Node.js server starts.
 */
async function initializeDatabase() {
    // Allow only safe database names (letters, numbers, underscores)
    if (!/^[a-zA-Z0-9_]+$/.test(dbConfig.database)) {
        throw new Error('Invalid DB_NAME. Use only letters, numbers, and underscores.');
    }

    // Step 1: Connect to MySQL server first to ensure the database exists
    const setupConnection = await mysql.createConnection({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password
    });

    await setupConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await setupConnection.end();

    // Step 2: Create a reusable connection pool for the database
    pool = mysql.createPool({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password,
        database: dbConfig.database,
        waitForConnections: true,
        connectionLimit: 10
    });

    // Step 3: Create users table and seed default demo account
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) NOT NULL UNIQUE,
            password VARCHAR(100) NOT NULL,
            full_name VARCHAR(150) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await pool.query(
        `INSERT IGNORE INTO users (username, password, full_name) VALUES (?, ?, ?)`,
        ['student', '12345', 'Student User']
    );

    // Step 4: Create resumes table if it does not exist
    await pool.query(`
        CREATE TABLE IF NOT EXISTS resumes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(150) NOT NULL,
            prof_title VARCHAR(150) DEFAULT '',
            email VARCHAR(150) NOT NULL,
            phone VARCHAR(50) DEFAULT '',
            address VARCHAR(255) DEFAULT '',
            city VARCHAR(150) DEFAULT '',
            linkedin VARCHAR(255) DEFAULT '',
            github VARCHAR(255) DEFAULT '',
            summary TEXT,
            edu1_degree VARCHAR(150) DEFAULT '',
            edu1_college VARCHAR(200) DEFAULT '',
            edu1_univ VARCHAR(200) DEFAULT '',
            edu1_year VARCHAR(50) DEFAULT '',
            edu1_grade VARCHAR(50) DEFAULT '',
            edu2_degree VARCHAR(150) DEFAULT '',
            edu2_college VARCHAR(200) DEFAULT '',
            edu2_univ VARCHAR(200) DEFAULT '',
            edu2_year VARCHAR(50) DEFAULT '',
            edu2_grade VARCHAR(50) DEFAULT '',
            skills TEXT,
            proj1_name VARCHAR(200) DEFAULT '',
            proj1_tech VARCHAR(200) DEFAULT '',
            proj1_desc TEXT,
            proj2_name VARCHAR(200) DEFAULT '',
            proj2_tech VARCHAR(200) DEFAULT '',
            proj2_desc TEXT,
            exp1_role VARCHAR(150) DEFAULT '',
            exp1_company VARCHAR(150) DEFAULT '',
            exp1_duration VARCHAR(100) DEFAULT '',
            exp1_desc TEXT,
            certifications TEXT,
            hobbies TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `);

    console.log(`Connected to MySQL database "${dbConfig.database}" successfully.`);
}

/**
 * Returns the active MySQL connection pool.
 */
function getPool() {
    if (!pool) {
        throw new Error('Database pool is not initialized yet.');
    }
    return pool;
}

module.exports = {
    initializeDatabase,
    getPool
};
