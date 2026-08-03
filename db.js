const mysql = require('mysql2/promise');

// Update these values to match your local MySQL setup
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',          // <-- put your MySQL root password here
    database: 'student_college_db',
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool;
