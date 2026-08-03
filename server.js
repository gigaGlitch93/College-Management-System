const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Students

app.get('/api/students', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Students ORDER BY StudentID');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a student
app.post('/api/students', async (req, res) => {
    try {
        const { name, email } = req.body;
        if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

        const [result] = await pool.query(
            'INSERT INTO Students (Name, Email) VALUES (?, ?)',
            [name, email]
        );
        res.json({ StudentID: result.insertId, Name: name, Email: email });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Edit a student
app.put('/api/students/:id', async (req, res) => {
    try {
        const { name, email } = req.body;
        if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

        await pool.query(
            'UPDATE Students SET Name = ?, Email = ? WHERE StudentID = ?',
            [name, email, req.params.id]
        );
        res.json({ StudentID: Number(req.params.id), Name: name, Email: email });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a student
app.delete('/api/students/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM Students WHERE StudentID = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Courses

app.get('/api/courses', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Courses ORDER BY CourseID');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a course
app.post('/api/courses', async (req, res) => {
    try {
        const { courseName, credits } = req.body;
        if (!courseName || !credits) return res.status(400).json({ error: 'Course name and credits are required' });

        const [result] = await pool.query(
            'INSERT INTO Courses (CourseName, Credits) VALUES (?, ?)',
            [courseName, credits]
        );
        res.json({ CourseID: result.insertId, CourseName: courseName, Credits: credits });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Edit a course
app.put('/api/courses/:id', async (req, res) => {
    try {
        const { courseName, credits } = req.body;
        if (!courseName || !credits) return res.status(400).json({ error: 'Course name and credits are required' });

        await pool.query(
            'UPDATE Courses SET CourseName = ?, Credits = ? WHERE CourseID = ?',
            [courseName, credits, req.params.id]
        );
        res.json({ CourseID: Number(req.params.id), CourseName: courseName, Credits: credits });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a course
app.delete('/api/courses/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM Courses WHERE CourseID = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Enrollments
// Enroll a student in a course
app.post('/api/enrollments', async (req, res) => {
    try {
        const { studentId, courseId, grade } = req.body;
        if (!studentId || !courseId) return res.status(400).json({ error: 'studentId and courseId are required' });

        await pool.query(
            'INSERT INTO Enrollments (StudentID, CourseID, Grade) VALUES (?, ?, ?)',
            [studentId, courseId, grade || null]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update a grade for an enrollment
app.put('/api/enrollments/:studentId/:courseId', async (req, res) => {
    try {
        const { grade } = req.body;
        await pool.query(
            'UPDATE Enrollments SET Grade = ? WHERE StudentID = ? AND CourseID = ?',
            [grade, req.params.studentId, req.params.courseId]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Drop a course (delete enrollment)
app.delete('/api/enrollments/:studentId/:courseId', async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM Enrollments WHERE StudentID = ? AND CourseID = ?',
            [req.params.studentId, req.params.courseId]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all courses (with grade) for a given student
app.get('/api/students/:id/courses', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT c.CourseID, c.CourseName, c.Credits, e.Grade
             FROM Enrollments e
             JOIN Courses c ON e.CourseID = c.CourseID
             WHERE e.StudentID = ?`,
            [req.params.id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all students (with grade) for a given course
app.get('/api/courses/:id/students', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT s.StudentID, s.Name, s.Email, e.Grade
             FROM Enrollments e
             JOIN Students s ON e.StudentID = s.StudentID
             WHERE e.CourseID = ?`,
            [req.params.id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Views / aggregates
// GPA per student (from the StudentGPA view)
app.get('/api/gpa', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM StudentGPA');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Enrollment count per course (from the CourseEnrollmentCount view)
app.get('/api/course-stats', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM CourseEnrollmentCount ORDER BY TotalEnrolled DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
