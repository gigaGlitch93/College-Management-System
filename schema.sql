DROP DATABASE IF EXISTS student_college_db;
CREATE DATABASE student_college_db;
USE student_college_db;

-- TABLES

CREATE TABLE Students (
    StudentID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    Email VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE Courses (
    CourseID INT PRIMARY KEY AUTO_INCREMENT,
    CourseName VARCHAR(50) NOT NULL,
    Credits INT NOT NULL CHECK (Credits > 0)
);

CREATE TABLE Enrollments (
    StudentID INT NOT NULL,
    CourseID INT NOT NULL,
    Grade CHAR(2),
    PRIMARY KEY (StudentID, CourseID),
    FOREIGN KEY (StudentID) REFERENCES Students(StudentID) ON DELETE CASCADE,
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID) ON DELETE CASCADE
);

-- SAMPLE DATA

INSERT INTO Students (Name, Email) VALUES
('Aarav Sharma', 'aarav@example.com'),
('Priya Nair', 'priya@example.com'),
('Rohan Gupta', 'rohan@example.com'),
('Sneha Rao', 'sneha@example.com'),
('Karan Mehta', 'karan@example.com');

INSERT INTO Courses (CourseName, Credits) VALUES
('Database Systems', 4),
('Data Structures', 4),
('Operating Systems', 3),
('Computer Networks', 3),
('Web Development', 2);

INSERT INTO Enrollments (StudentID, CourseID, Grade) VALUES
(1, 1, 'A'),
(1, 2, 'B'),
(1, 3, 'A'),
(2, 1, 'B'),
(2, 4, 'A'),
(3, 2, 'C'),
(3, 3, 'B'),
(4, 1, 'A'),
(4, 5, 'A'),
(5, 4, 'B'),
(5, 5, 'C');

-- VIEW: Student GPA
-- Grade points: A=10, B=8, C=6, D=4, F=0 (adjust to your grading scale)

CREATE VIEW StudentGPA AS
SELECT
    s.StudentID,
    s.Name,
    ROUND(
        SUM(
            (CASE e.Grade
                WHEN 'A' THEN 10
                WHEN 'B' THEN 8
                WHEN 'C' THEN 6
                WHEN 'D' THEN 4
                WHEN 'F' THEN 0
                ELSE 0
            END) * c.Credits
        ) / SUM(c.Credits), 2
    ) AS GPA
FROM Students s
JOIN Enrollments e ON s.StudentID = e.StudentID
JOIN Courses c ON e.CourseID = c.CourseID
GROUP BY s.StudentID, s.Name;

-- VIEW: Course Enrollment Count

CREATE VIEW CourseEnrollmentCount AS
SELECT
    c.CourseID,
    c.CourseName,
    COUNT(e.StudentID) AS TotalEnrolled
FROM Courses c
LEFT JOIN Enrollments e ON c.CourseID = e.CourseID
GROUP BY c.CourseID, c.CourseName;

-- TRIGGER: logs every new enrollment to an audit table

CREATE TABLE EnrollmentAudit (
    AuditID INT PRIMARY KEY AUTO_INCREMENT,
    StudentID INT,
    CourseID INT,
    ActionTime DATETIME DEFAULT CURRENT_TIMESTAMP
);

DELIMITER //
CREATE TRIGGER after_enrollment_insert
AFTER INSERT ON Enrollments
FOR EACH ROW
BEGIN
    INSERT INTO EnrollmentAudit (StudentID, CourseID)
    VALUES (NEW.StudentID, NEW.CourseID);
END //
DELIMITER ;

-- Sample queries you can run/demo

-- 1. All courses a given student is enrolled in, with grades
-- SELECT c.CourseName, e.Grade
-- FROM Enrollments e
-- JOIN Courses c ON e.CourseID = c.CourseID
-- WHERE e.StudentID = 1;

-- 2. All students enrolled in a given course
-- SELECT s.Name, e.Grade
-- FROM Enrollments e
-- JOIN Students s ON e.StudentID = s.StudentID
-- WHERE e.CourseID = 1;

-- 3. GPA of every student (uses the view)
-- SELECT * FROM StudentGPA;

-- 4. Course with the most enrollments
-- SELECT * FROM CourseEnrollmentCount ORDER BY TotalEnrolled DESC LIMIT 1;
