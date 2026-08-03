# Student-College Management System

DBMS mini project - Node.js + Express + MySQL.

Tracks students, courses, and enrollments. Includes a many-to-many
relationship (students to courses), two views for GPA and enrollment
counts, and a trigger that logs enrollments to an audit table.

## Setup

1. Install Node.js and MySQL if you don't have them.

2. Run schema.sql to create the database:
   ```
   mysql -u root -p < schema.sql
   ```

3. Open db.js and set your MySQL password (and user/host if different).

4. Install dependencies:
   ```
   npm install
   ```

5. Start the server:
   ```
   npm start
   ```

6. Open http://localhost:3000

## Structure

- schema.sql - tables, views, trigger, sample data
- db.js - MySQL connection
- server.js - Express routes
- public/ - frontend (index.html, style.css, script.js)

## Tables

- Students (StudentID, Name, Email)
- Courses (CourseID, CourseName, Credits)
- Enrollments (StudentID, CourseID, Grade) - junction table for the
  many-to-many relationship between Students and Courses

## Views

- StudentGPA - GPA per student, weighted by course credits
- CourseEnrollmentCount - number of students enrolled per course

Grade points used in the GPA view: A=10, B=8, C=6, D=4, F=0. Change this
in schema.sql if your grading scale is different.

## Trigger

after_enrollment_insert - fires on every insert into Enrollments, logs
the student/course/timestamp into EnrollmentAudit.
