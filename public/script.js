const API = '/api';

// Letterhead date
document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// Stamp animation
function showStamp(text) {
    const overlay = document.getElementById('stampOverlay');
    const mark = document.getElementById('stampMark');
    mark.textContent = text;
    overlay.style.display = 'flex';
    overlay.classList.remove('show');
    void overlay.offsetWidth; // restart animation
    overlay.classList.add('show');
    setTimeout(() => { overlay.style.display = 'none'; }, 650);
}

// Icon buttons
const editIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const removeIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;
const saveIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
const cancelIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="M6 6l12 12"/></svg>`;

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');

        if (btn.dataset.tab === 'gpa') loadGPA();
        if (btn.dataset.tab === 'stats') loadStats();
    });
});

// Students
async function loadStudents() {
    const res = await fetch(`${API}/students`);
    const students = await res.json();

    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = students.map(s => `
        <tr data-id="${s.StudentID}">
            <td>#${String(s.StudentID).padStart(3, '0')}</td>
            <td class="cell-name">${s.Name}</td>
            <td class="cell-email">${s.Email}</td>
            <td class="row-actions">
                <button class="icon-btn" title="Edit" onclick="editStudentRow(${s.StudentID})">${editIcon}</button>
                <button class="icon-btn danger" title="Remove" onclick="deleteStudent(${s.StudentID})">${removeIcon}</button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="4">No students on file yet.</td></tr>';

    const options = students.map(s => `<option value="${s.StudentID}">${s.Name}</option>`).join('');
    document.getElementById('enrollStudent').innerHTML = options;
    document.getElementById('lookupStudent').innerHTML = options;
}

function editStudentRow(id) {
    const row = document.querySelector(`#studentsTableBody tr[data-id="${id}"]`);
    const name = row.querySelector('.cell-name').textContent;
    const email = row.querySelector('.cell-email').textContent;

    row.querySelector('.cell-name').innerHTML = `<input type="text" class="edit-input" value="${name}">`;
    row.querySelector('.cell-email').innerHTML = `<input type="email" class="edit-input" value="${email}">`;
    row.querySelector('.row-actions').innerHTML = `
        <button class="icon-btn" title="Save" onclick="saveStudentRow(${id})">${saveIcon}</button>
        <button class="icon-btn" title="Cancel" onclick="loadStudents()">${cancelIcon}</button>
    `;
}

async function saveStudentRow(id) {
    const row = document.querySelector(`#studentsTableBody tr[data-id="${id}"]`);
    const name = row.querySelector('.cell-name input').value;
    const email = row.querySelector('.cell-email input').value;

    await fetch(`${API}/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
    });

    showStamp('UPDATED');
    loadStudents();
}

document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('studentName').value;
    const email = document.getElementById('studentEmail').value;

    await fetch(`${API}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
    });

    e.target.reset();
    showStamp('FILED');
    loadStudents();
});

async function deleteStudent(id) {
    await fetch(`${API}/students/${id}`, { method: 'DELETE' });
    loadStudents();
}

// Courses
async function loadCourses() {
    const res = await fetch(`${API}/courses`);
    const courses = await res.json();

    const tbody = document.getElementById('coursesTableBody');
    tbody.innerHTML = courses.map(c => `
        <tr data-id="${c.CourseID}">
            <td>#${String(c.CourseID).padStart(3, '0')}</td>
            <td class="cell-name">${c.CourseName}</td>
            <td class="cell-credits">${c.Credits}</td>
            <td class="row-actions">
                <button class="icon-btn" title="Edit" onclick="editCourseRow(${c.CourseID})">${editIcon}</button>
                <button class="icon-btn danger" title="Remove" onclick="deleteCourse(${c.CourseID})">${removeIcon}</button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="4">No courses in the catalog yet.</td></tr>';

    const options = courses.map(c => `<option value="${c.CourseID}">${c.CourseName}</option>`).join('');
    document.getElementById('enrollCourse').innerHTML = options;
}

function editCourseRow(id) {
    const row = document.querySelector(`#coursesTableBody tr[data-id="${id}"]`);
    const name = row.querySelector('.cell-name').textContent;
    const credits = row.querySelector('.cell-credits').textContent;

    row.querySelector('.cell-name').innerHTML = `<input type="text" class="edit-input" value="${name}">`;
    row.querySelector('.cell-credits').innerHTML = `<input type="number" min="1" class="edit-input edit-input-narrow" value="${credits}">`;
    row.querySelector('.row-actions').innerHTML = `
        <button class="icon-btn" title="Save" onclick="saveCourseRow(${id})">${saveIcon}</button>
        <button class="icon-btn" title="Cancel" onclick="loadCourses()">${cancelIcon}</button>
    `;
}

async function saveCourseRow(id) {
    const row = document.querySelector(`#coursesTableBody tr[data-id="${id}"]`);
    const courseName = row.querySelector('.cell-name input').value;
    const credits = row.querySelector('.cell-credits input').value;

    await fetch(`${API}/courses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseName, credits })
    });

    showStamp('UPDATED');
    loadCourses();
}

document.getElementById('courseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const courseName = document.getElementById('courseName').value;
    const credits = document.getElementById('courseCredits').value;

    await fetch(`${API}/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseName, credits })
    });

    e.target.reset();
    showStamp('FILED');
    loadCourses();
});

async function deleteCourse(id) {
    await fetch(`${API}/courses/${id}`, { method: 'DELETE' });
    loadCourses();
}

// Enrollments
document.getElementById('enrollForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const studentId = document.getElementById('enrollStudent').value;
    const courseId = document.getElementById('enrollCourse').value;
    const grade = document.getElementById('enrollGrade').value;

    const res = await fetch(`${API}/enrollments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, courseId, grade })
    });

    if (res.ok) {
        e.target.reset();
        showStamp('ENROLLED');
    } else {
        const err = await res.json();
        alert('Error: ' + err.error);
    }
});

document.getElementById('lookupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const studentId = document.getElementById('lookupStudent').value;
    if (!studentId) return;

    const res = await fetch(`${API}/students/${studentId}/courses`);
    const rows = await res.json();

    const tbody = document.getElementById('studentCoursesBody');
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>${r.CourseName}</td>
            <td>${r.Credits}</td>
            <td>${r.Grade || '—'}</td>
            <td><button class="icon-btn danger" title="Drop course" onclick="dropCourse(${studentId}, ${r.CourseID})">${removeIcon}</button></td>
        </tr>
    `).join('') || '<tr><td colspan="4">No courses enrolled yet.</td></tr>';
});

async function dropCourse(studentId, courseId) {
    await fetch(`${API}/enrollments/${studentId}/${courseId}`, { method: 'DELETE' });
    document.getElementById('lookupForm').requestSubmit();
}

// GPA View
async function loadGPA() {
    const res = await fetch(`${API}/gpa`);
    const rows = await res.json();

    const tbody = document.getElementById('gpaTableBody');
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>#${String(r.StudentID).padStart(3, '0')}</td>
            <td>${r.Name}</td>
            <td>${r.GPA}</td>
        </tr>
    `).join('') || '<tr><td colspan="3">No grades on record yet.</td></tr>';
}

// Course Stats View
async function loadStats() {
    const res = await fetch(`${API}/course-stats`);
    const rows = await res.json();

    const tbody = document.getElementById('statsTableBody');
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>#${String(r.CourseID).padStart(3, '0')}</td>
            <td>${r.CourseName}</td>
            <td>${r.TotalEnrolled}</td>
        </tr>
    `).join('') || '<tr><td colspan="3">No courses in the catalog yet.</td></tr>';
}

// Init
loadStudents();
loadCourses();
