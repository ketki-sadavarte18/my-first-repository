/* ==================================================
   CAREER CANVAS - Node.js & Express Backend (server.js)
   Serves frontend pages and provides REST APIs for CRUD
   ================================================== */

const express = require('express');
const path = require('path');
require('dotenv').config();

const { initializeDatabase, getPool } = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware to parse JSON request bodies and serve static frontend files
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Mapping between frontend camelCase properties and MySQL snake_case columns
const RESUME_FIELDS = [
    ['fullName', 'full_name'],
    ['profTitle', 'prof_title'],
    ['email', 'email'],
    ['phone', 'phone'],
    ['address', 'address'],
    ['city', 'city'],
    ['linkedin', 'linkedin'],
    ['github', 'github'],
    ['summary', 'summary'],
    ['edu1Degree', 'edu1_degree'],
    ['edu1College', 'edu1_college'],
    ['edu1Univ', 'edu1_univ'],
    ['edu1Year', 'edu1_year'],
    ['edu1Grade', 'edu1_grade'],
    ['edu2Degree', 'edu2_degree'],
    ['edu2College', 'edu2_college'],
    ['edu2Univ', 'edu2_univ'],
    ['edu2Year', 'edu2_year'],
    ['edu2Grade', 'edu2_grade'],
    ['skills', 'skills'],
    ['proj1Name', 'proj1_name'],
    ['proj1Tech', 'proj1_tech'],
    ['proj1Desc', 'proj1_desc'],
    ['proj2Name', 'proj2_name'],
    ['proj2Tech', 'proj2_tech'],
    ['proj2Desc', 'proj2_desc'],
    ['exp1Role', 'exp1_role'],
    ['exp1Company', 'exp1_company'],
    ['exp1Duration', 'exp1_duration'],
    ['exp1Desc', 'exp1_desc'],
    ['certifications', 'certifications'],
    ['hobbies', 'hobbies']
];

/**
 * Validates required fields and basic formats for resume data.
 * Returns an error string if invalid, or null if valid.
 */
function validateResumeInput(body) {
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';

    if (!fullName || !email) {
        return 'Full Name and Email Address are required.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return 'Please enter a valid Email Address.';
    }

    return null;
}

/**
 * Extracts trimmed string values from request body in RESUME_FIELDS order.
 */
function extractResumeValues(body) {
    return RESUME_FIELDS.map(([jsKey]) => {
        const value = body[jsKey];
        return typeof value === 'string' ? value.trim() : '';
    });
}

/**
 * Converts a MySQL database row into the camelCase resume object expected by the frontend.
 */
function mapRowToResume(row) {
    const resume = {
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };

    for (const [jsKey, dbCol] of RESUME_FIELDS) {
        resume[jsKey] = row[dbCol] || '';
    }

    return resume;
}

/**
 * Parses and validates a numeric route ID parameter.
 */
function parseResumeId(idParam) {
    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }
    return id;
}

// --------------------------------------------------
// ROUTES
// --------------------------------------------------

// Default route redirects to the login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Simple health check endpoint
app.get('/api/health', async (req, res) => {
    try {
        await getPool().query('SELECT 1');
        res.json({ success: true, message: 'Backend and MySQL database are connected.' });
    } catch (error) {
        console.error('Health check failed:', error);
        res.status(500).json({ success: false, message: 'Database connection error.' });
    }
});

// POST /api/login - Verify demo student credentials against MySQL users table
app.post('/api/login', async (req, res) => {
    try {
        const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
        const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please enter both username and password.'
            });
        }

        const [rows] = await getPool().query(
            'SELECT id, username, full_name FROM users WHERE username = ? AND password = ?',
            [username, password]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password.'
            });
        }

        res.json({
            success: true,
            message: 'Login successful.',
            user: {
                id: rows[0].id,
                username: rows[0].username,
                fullName: rows[0].full_name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login. Please try again.'
        });
    }
});

// CREATE: POST /api/resumes - Save a new resume record in MySQL
app.post('/api/resumes', async (req, res) => {
    try {
        const validationError = validateResumeInput(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const columnNames = RESUME_FIELDS.map(([, dbCol]) => dbCol).join(', ');
        const placeholders = RESUME_FIELDS.map(() => '?').join(', ');
        const values = extractResumeValues(req.body);

        const sql = `INSERT INTO resumes (${columnNames}) VALUES (${placeholders})`;
        const [result] = await getPool().query(sql, values);

        res.status(201).json({
            success: true,
            message: 'Resume created and saved to database successfully!',
            id: result.insertId
        });
    } catch (error) {
        console.error('Create resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to save resume to the database.'
        });
    }
});

// READ ALL: GET /api/resumes - Fetch all saved resumes from MySQL
app.get('/api/resumes', async (req, res) => {
    try {
        const [rows] = await getPool().query(
            'SELECT * FROM resumes ORDER BY updated_at DESC, id DESC'
        );

        const resumes = rows.map(mapRowToResume);
        res.json({ success: true, resumes });
    } catch (error) {
        console.error('Fetch resumes error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to load resumes from the database.'
        });
    }
});

// READ ONE: GET /api/resumes/:id - Fetch a single resume by ID
app.get('/api/resumes/:id', async (req, res) => {
    try {
        const id = parseResumeId(req.params.id);
        if (!id) {
            return res.status(400).json({ success: false, message: 'Invalid resume ID.' });
        }

        const [rows] = await getPool().query('SELECT * FROM resumes WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        res.json({ success: true, resume: mapRowToResume(rows[0]) });
    } catch (error) {
        console.error('Fetch single resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to load resume details from the database.'
        });
    }
});

// UPDATE: PUT /api/resumes/:id - Update an existing resume record in MySQL
app.put('/api/resumes/:id', async (req, res) => {
    try {
        const id = parseResumeId(req.params.id);
        if (!id) {
            return res.status(400).json({ success: false, message: 'Invalid resume ID.' });
        }

        const validationError = validateResumeInput(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const setClause = RESUME_FIELDS.map(([, dbCol]) => `${dbCol} = ?`).join(', ');
        const values = extractResumeValues(req.body);
        values.push(id);

        const sql = `UPDATE resumes SET ${setClause} WHERE id = ?`;
        const [result] = await getPool().query(sql, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        res.json({
            success: true,
            message: 'Resume updated in database successfully!',
            id
        });
    } catch (error) {
        console.error('Update resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update resume in the database.'
        });
    }
});

// DELETE: DELETE /api/resumes/:id - Remove a resume record from MySQL
app.delete('/api/resumes/:id', async (req, res) => {
    try {
        const id = parseResumeId(req.params.id);
        if (!id) {
            return res.status(400).json({ success: false, message: 'Invalid resume ID.' });
        }

        const [result] = await getPool().query('DELETE FROM resumes WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        res.json({
            success: true,
            message: 'Resume deleted from database successfully!'
        });
    } catch (error) {
        console.error('Delete resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete resume from the database.'
        });
    }
});

// Start server after database initialization
async function startServer() {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log(`Career Canvas server is running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server due to database error:', error.message);
        if (error.code === 'ER_ACCESS_DENIED_ERROR' || process.env.DB_PASSWORD === 'YOUR_MYSQL_PASSWORD') {
            console.error('Hint: Check DB_USER and DB_PASSWORD in your .env file (make sure you replaced YOUR_MYSQL_PASSWORD).');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('Hint: MySQL Server is not running. Start the MySQL80 service and try again.');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('Hint: Check DB_NAME in your .env file or run database.sql in MySQL Workbench.');
        } else {
            console.error('Hint: Check your MySQL server status and .env configuration.');
        }
        process.exit(1);
    }
}

startServer();
