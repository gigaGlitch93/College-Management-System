const { useState, useEffect } = React;

function api(path, options = {}) {
  return fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include',
    ...options,
  }).then(async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  });
}

function rowId(row) {
  return row.id || row._id;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentName, setStudentName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1');
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const [info, setInfo] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showVerifyForm, setShowVerifyForm] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(true);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createAccount(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          role: 'student',
          name: studentName,
          roll_no: rollNo,
          department,
          year,
        }),
      });
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function requestReset(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await api('/api/auth/reset-request', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail }),
      });
      setInfo('Reset email sent. Check your inbox for the token.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmReset(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await api('/api/auth/reset-confirm', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, new_password: resetPassword }),
      });
      setInfo('Password reset successful. You can now sign in.');
      setResetToken('');
      setResetPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function requestVerify(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await api('/api/auth/verify-request', {
        method: 'POST',
        body: JSON.stringify({ email: verifyEmail }),
      });
      setInfo('Verification token sent to your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmVerify(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await api('/api/auth/verify', {
        method: 'POST',
        body: JSON.stringify({ token: verifyToken }),
      });
      setInfo('Email verified. You can sign in now.');
      setVerifyToken('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="hero-pill">Secure Campus Suite</div>
        <div className="brand">
          <div className="brand-badge"></div>
          <div>
            <h1>CampusOS</h1>
            <p>College Management Suite</p>
          </div>
        </div>
        <h2>Everything your campus needs, in one workspace.</h2>
        <p className="muted">
          Manage students, faculty, courses, fees, library, documents, and audit trails
          with secure role-based access.
        </p>
        <div className="hero-list">
          <div className="hero-item">Attendance and grades with real-time insights</div>
          <div className="hero-item">Timetables, fees, and library workflows</div>
          <div className="hero-item">Secure messaging, documents, and reports</div>
        </div>
        <div className="hero-metrics">
          <div>
            <span>12+</span>
            <small>Modules</small>
          </div>
          <div>
            <span>RBAC</span>
            <small>Security</small>
          </div>
          <div>
            <span>PDF</span>
            <small>Reports</small>
          </div>
        </div>
      </div>

      <div className="card login-card">
        <h2>Sign in</h2>
        <p className="muted">Access your campus workspace.</p>
        {error && <div className="notice">{error}</div>}
        {info && <div className="notice" style={{ background: '#e8f2ff', borderColor: '#cfe2ff', color: '#1e3a8a' }}>{info}</div>}
        <form onSubmit={submit} className="grid">
          <div>
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </div>
          <div>
            <label>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          </div>
          <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <div className="login-footer muted">
          By continuing, you agree to your institution's data policy.
        </div>

      <div className="grid" style={{ marginTop: '16px' }}>
        {showCreate && (
          <button className="secondary" type="button" onClick={() => setShowCreateForm((v) => !v)}>
            {showCreateForm ? 'Hide' : 'Create new student account'}
          </button>
        )}
        <button className="secondary" type="button" onClick={() => setShowVerifyForm((v) => !v)}>
          {showVerifyForm ? 'Hide' : 'Verify email'}
        </button>
        <button className="secondary" type="button" onClick={() => setShowResetForm((v) => !v)}>
          {showResetForm ? 'Hide' : 'Reset password'}
        </button>
      </div>

        {showCreate && showCreateForm && (
          <form className="grid" style={{ marginTop: '14px' }} onSubmit={createAccount}>
            <div className="form-grid">
            <div className="form-row">
              <label>Full Name</label>
              <input value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Roll No</label>
              <input value={rollNo} onChange={(e) => setRollNo(e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Department</label>
              <input value={department} onChange={(e) => setDepartment(e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Year</label>
              <input type="number" min="1" max="6" value={year} onChange={(e) => setYear(e.target.value)} required />
            </div>
          </div>
          <button className="secondary" type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create account'}
          </button>
          </form>
        )}

        {showVerifyForm && (
        <>
          <form className="grid" style={{ marginTop: '14px' }} onSubmit={requestVerify}>
            <div className="form-row">
              <label>Email</label>
              <input value={verifyEmail} onChange={(e) => setVerifyEmail(e.target.value)} type="email" placeholder="Email for verification" />
            </div>
            <button className="secondary" type="submit" disabled={loading}>Send verification token</button>
          </form>
          <form className="grid" style={{ marginTop: '12px' }} onSubmit={confirmVerify}>
            <div className="form-row">
              <label>Verification token</label>
              <input value={verifyToken} onChange={(e) => setVerifyToken(e.target.value)} placeholder="Paste token" />
            </div>
            <button className="secondary" type="submit" disabled={loading}>Verify email</button>
          </form>
        </>
        )}

        {showResetForm && (
        <>
          <form className="grid" style={{ marginTop: '14px' }} onSubmit={requestReset}>
            <div className="form-row">
              <label>Email</label>
              <input value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} type="email" placeholder="Email for reset token" />
            </div>
            <button className="secondary" type="submit" disabled={loading}>Send reset token</button>
          </form>
          <form className="grid" style={{ marginTop: '12px' }} onSubmit={confirmReset}>
            <div className="form-row">
              <label>Reset token</label>
              <input value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Paste token" />
            </div>
            <div className="form-row">
              <label>New password</label>
              <input value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} type="password" placeholder="New password" />
            </div>
            <button className="secondary" type="submit" disabled={loading}>Reset password</button>
          </form>
        </>
        )}
      </div>
    </div>
  );
}

function Dashboard({ stats }) {
  return (
    <div className="dashboard">
      <div className="stat">
        <h3>Students</h3>
        <p>{stats.students}</p>
      </div>
      <div className="stat">
        <h3>Faculty</h3>
        <p>{stats.faculty}</p>
      </div>
      <div className="stat">
        <h3>Courses</h3>
        <p>{stats.courses}</p>
      </div>
      <div className="stat">
        <h3>Enrollments</h3>
        <p>{stats.enrollments}</p>
      </div>
      <div className="stat">
        <h3>Attendance</h3>
        <p>{stats.attendance}</p>
      </div>
      <div className="stat">
        <h3>Grades</h3>
        <p>{stats.grades}</p>
      </div>
      <div className="stat">
        <h3>Notices</h3>
        <p>{stats.notifications}</p>
      </div>
      <div className="stat">
        <h3>Timetable</h3>
        <p>{stats.timetable}</p>
      </div>
      <div className="stat">
        <h3>Fees</h3>
        <p>{stats.fees}</p>
      </div>
      <div className="stat">
        <h3>Books</h3>
        <p>{stats.books}</p>
      </div>
      <div className="stat">
        <h3>Loans</h3>
        <p>{stats.loans}</p>
      </div>
      <div className="stat">
        <h3>Messages</h3>
        <p>{stats.messages}</p>
      </div>
    </div>
  );
}

function Students({ data, onCreate, onUpdate, onDelete, readOnly, searchValue, onSearchChange, showSearch }) {
  const empty = { name: '', roll_no: '', department: '', year: 1, email: '' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({ name: row.name, roll_no: row.roll_no, department: row.department, year: row.year, email: row.email });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Students</h2>
        {editing && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {showSearch && (
        <div className="search-row">
          <input
            placeholder="Search students..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      )}
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-row">
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Roll No</label>
          <input value={form.roll_no} onChange={(e) => setForm({ ...form, roll_no: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Department</label>
          <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Year</label>
          <input type="number" min="1" max="6" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Email</label>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>&nbsp;</label>
          <button type="submit">{editing ? 'Update' : 'Add'} Student</button>
        </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Roll No</th>
            <th>Department</th>
            <th>Year</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.name}</td>
              <td>{row.roll_no}</td>
              <td>{row.department}</td>
              <td>{row.year}</td>
              <td>{row.email}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Faculty({ data, onCreate, onUpdate, onDelete, readOnly }) {
  const empty = { name: '', employee_no: '', department: '', email: '' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({ name: row.name, employee_no: row.employee_no, department: row.department, email: row.email });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Faculty</h2>
        {editing && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-row">
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Employee No</label>
          <input value={form.employee_no} onChange={(e) => setForm({ ...form, employee_no: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Department</label>
          <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Email</label>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>&nbsp;</label>
          <button type="submit">{editing ? 'Update' : 'Add'} Faculty</button>
        </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Employee No</th>
            <th>Department</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.name}</td>
              <td>{row.employee_no}</td>
              <td>{row.department}</td>
              <td>{row.email}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Courses({ data, onCreate, onUpdate, onDelete, readOnly, searchValue, onSearchChange, showSearch }) {
  const empty = { code: '', title: '', department: '', credits: 3, semester: 1 };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({ code: row.code, title: row.title, department: row.department, credits: row.credits, semester: row.semester });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Courses</h2>
        {editing && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {showSearch && (
        <div className="search-row">
          <input
            placeholder="Search courses..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      )}
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-row">
          <label>Course Code</label>
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Title</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Department</label>
          <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Credits</label>
          <input type="number" min="1" max="6" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Semester</label>
          <input type="number" min="1" max="8" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>&nbsp;</label>
          <button type="submit">{editing ? 'Update' : 'Add'} Course</button>
        </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Title</th>
            <th>Department</th>
            <th>Credits</th>
            <th>Semester</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.code}</td>
              <td>{row.title}</td>
              <td>{row.department}</td>
              <td>{row.credits}</td>
              <td>{row.semester}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Enrollments({ data, students, courses, onCreate, onUpdate, onDelete, readOnly }) {
  const empty = { student_id: '', course_id: '', status: 'active', grade: '' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({ student_id: '', course_id: '', status: row.status, grade: row.grade || '' });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Enrollments</h2>
        {editing && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
        {!editing && (
          <>
            <div className="form-row">
              <label>Student</label>
              <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.roll_no})</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Course</label>
              <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} required>
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                ))}
              </select>
            </div>
          </>
        )}
        <div className="form-row">
          <label>Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>
        <div className="form-row">
          <label>Grade</label>
          <input value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="A, B+, etc." />
        </div>
        <div className="form-row">
          <label>&nbsp;</label>
          <button type="submit">{editing ? 'Update' : 'Add'} Enrollment</button>
        </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Course</th>
            <th>Status</th>
            <th>Grade</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.student_name} ({row.roll_no})</td>
              <td>{row.course_code} - {row.course_title}</td>
              <td>{row.status}</td>
              <td>{row.grade || '-'}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Attendance({ data, students, courses, onCreate, onUpdate, onDelete, readOnly }) {
  const empty = { student_id: '', course_id: '', date: '', status: 'present' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({ student_id: '', course_id: '', date: row.date, status: row.status });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Attendance</h2>
        {editing && !readOnly && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
          {!editing && (
            <>
              <div className="form-row">
                <label>Student</label>
                <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                  <option value="">Select student</option>
                  {students.map((s) => (
                    <option key={s.id || s._id} value={s.id || s._id}>{s.name} ({s.roll_no})</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Course</label>
                <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} required>
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.id || c._id} value={c.id || c._id}>{c.code} - {c.title}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="form-row">
            <label>Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
            </select>
          </div>
          <div className="form-row">
            <label>&nbsp;</label>
            <button type="submit">{editing ? 'Update' : 'Add'} Attendance</button>
          </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Course</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.student_name} ({row.roll_no})</td>
              <td>{row.course_code} - {row.course_title}</td>
              <td>{row.date}</td>
              <td>{row.status}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Grades({ data, students, courses, onCreate, onUpdate, onDelete, readOnly }) {
  const empty = { student_id: '', course_id: '', assessment: '', score: '', grade: '', term: '' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({ student_id: '', course_id: '', assessment: row.assessment, score: row.score, grade: row.grade, term: row.term });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Gradebook</h2>
        {editing && !readOnly && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
          {!editing && (
            <>
              <div className="form-row">
                <label>Student</label>
                <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                  <option value="">Select student</option>
                  {students.map((s) => (
                    <option key={s.id || s._id} value={s.id || s._id}>{s.name} ({s.roll_no})</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Course</label>
                <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} required>
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.id || c._id} value={c.id || c._id}>{c.code} - {c.title}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="form-row">
            <label>Assessment</label>
            <input value={form.assessment} onChange={(e) => setForm({ ...form, assessment: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Score</label>
            <input type="number" min="0" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Grade</label>
            <input value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Term</label>
            <input value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>&nbsp;</label>
            <button type="submit">{editing ? 'Update' : 'Add'} Grade</button>
          </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Course</th>
            <th>Assessment</th>
            <th>Score</th>
            <th>Grade</th>
            <th>Term</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.student_name} ({row.roll_no})</td>
              <td>{row.course_code} - {row.course_title}</td>
              <td>{row.assessment}</td>
              <td>{row.score}</td>
              <td>{row.grade}</td>
              <td>{row.term}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Notifications({ data, onCreate, onDelete, readOnly, canDelete }) {
  const empty = { title: '', message: '', audience: 'all' };
  const [form, setForm] = useState(empty);

  function handleSubmit(e) {
    e.preventDefault();
    onCreate(form);
    setForm(empty);
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Notifications</h2>
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-row">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Audience</label>
            <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
              <option value="all">All</option>
              <option value="students">Students</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>
          <div className="form-row" style={{ gridColumn: '1 / -1' }}>
            <label>Message</label>
            <input value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>&nbsp;</label>
            <button type="submit">Publish</button>
          </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Message</th>
            <th>Audience</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.title}</td>
              <td>{row.message}</td>
              <td>{row.audience}</td>
              <td>{row.created_at?.slice(0, 10)}</td>
              <td className="row-actions">
                {canDelete && (
                  <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Timetable({ data, courses, onCreate, onUpdate, onDelete, readOnly }) {
  const empty = { course_id: '', day: 'Mon', start_time: '', end_time: '', room: '', faculty_name: '', department: '', year: 1 };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({
      course_id: row.course_id || '',
      day: row.day,
      start_time: row.start_time,
      end_time: row.end_time,
      room: row.room,
      faculty_name: row.faculty_name,
      department: row.department,
      year: row.year,
    });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Timetable</h2>
        {editing && !readOnly && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
          {!editing && (
            <div className="form-row">
              <label>Course</label>
              <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} required>
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id || c._id} value={c.id || c._id}>{c.code} - {c.title}</option>
                ))}
              </select>
            </div>
          )}
          <div className="form-row">
            <label>Day</label>
            <select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
              <option value="Mon">Mon</option>
              <option value="Tue">Tue</option>
              <option value="Wed">Wed</option>
              <option value="Thu">Thu</option>
              <option value="Fri">Fri</option>
              <option value="Sat">Sat</option>
            </select>
          </div>
          <div className="form-row">
            <label>Start</label>
            <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>End</label>
            <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Room</label>
            <input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Faculty Name</label>
            <input value={form.faculty_name} onChange={(e) => setForm({ ...form, faculty_name: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Department</label>
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Year</label>
            <input type="number" min="1" max="6" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>&nbsp;</label>
            <button type="submit">{editing ? 'Update' : 'Add'} Slot</button>
          </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Day</th>
            <th>Time</th>
            <th>Room</th>
            <th>Faculty</th>
            <th>Dept</th>
            <th>Year</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.course_code ? `${row.course_code} - ${row.course_title}` : (row.course_title || '-')}</td>
              <td>{row.day}</td>
              <td>{row.start_time} - {row.end_time}</td>
              <td>{row.room}</td>
              <td>{row.faculty_name}</td>
              <td>{row.department}</td>
              <td>{row.year}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Fees({ data, students, onCreate, onUpdate, onDelete, readOnly }) {
  const empty = { student_id: '', amount: '', due_date: '', status: 'pending', paid_on: '', note: '' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      onUpdate(rowId(editing), form);
      setEditing(null);
    } else {
      onCreate(form);
    }
    setForm(empty);
  }

  function startEdit(row) {
    setEditing(row);
    setForm({
      student_id: '',
      amount: row.amount,
      due_date: row.due_date,
      status: row.status,
      paid_on: row.paid_on || '',
      note: row.note || '',
    });
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Fees</h2>
        {editing && !readOnly && <button className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
          {!editing && (
            <div className="form-row">
              <label>Student</label>
              <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s.id || s._id} value={s.id || s._id}>{s.name} ({s.roll_no})</option>
                ))}
              </select>
            </div>
          )}
          <div className="form-row">
            <label>Amount</label>
            <input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Due Date</label>
            <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </select>
          </div>
          <div className="form-row">
            <label>Paid On</label>
            <input type="date" value={form.paid_on} onChange={(e) => setForm({ ...form, paid_on: e.target.value })} />
          </div>
          <div className="form-row">
            <label>Note</label>
            <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
          <div className="form-row">
            <label>&nbsp;</label>
            <button type="submit">{editing ? 'Update' : 'Add'} Fee</button>
          </div>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Amount</th>
            <th>Due</th>
            <th>Status</th>
            <th>Paid On</th>
            <th>Note</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.student_name} ({row.roll_no})</td>
              <td>{row.amount}</td>
              <td>{row.due_date}</td>
              <td>{row.status}</td>
              <td>{row.paid_on || '-'}</td>
              <td>{row.note || '-'}</td>
              <td className="row-actions">
                {!readOnly && (
                  <>
                    <button className="secondary" onClick={() => startEdit(row)}>Edit</button>
                    <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Library({ books, loans, students, onCreateBook, onUpdateBook, onDeleteBook, onCreateLoan, onUpdateLoan, onDeleteLoan, readOnly }) {
  const emptyBook = { title: '', author: '', isbn: '', copies: 1 };
  const emptyLoan = { book_id: '', student_id: '', issued_on: '', due_on: '' };
  const [bookForm, setBookForm] = useState(emptyBook);
  const [loanForm, setLoanForm] = useState(emptyLoan);
  const [editingBook, setEditingBook] = useState(null);
  const [editingLoan, setEditingLoan] = useState(null);

  function submitBook(e) {
    e.preventDefault();
    if (editingBook) {
      onUpdateBook(rowId(editingBook), bookForm);
      setEditingBook(null);
    } else {
      onCreateBook(bookForm);
    }
    setBookForm(emptyBook);
  }

  function submitLoan(e) {
    e.preventDefault();
    if (editingLoan) {
      onUpdateLoan(rowId(editingLoan), loanForm);
      setEditingLoan(null);
    } else {
      onCreateLoan(loanForm);
    }
    setLoanForm(emptyLoan);
  }

  return (
    <div className="grid">
      <div className="card">
        <div className="topbar">
          <h2>Library Books</h2>
          {editingBook && !readOnly && <button className="ghost" onClick={() => { setEditingBook(null); setBookForm(emptyBook); }}>Cancel edit</button>}
        </div>
        {!readOnly && (
          <form onSubmit={submitBook} className="form-grid">
            <div className="form-row">
              <label>Title</label>
              <input value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>Author</label>
              <input value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>ISBN</label>
              <input value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>Copies</label>
              <input type="number" min="1" value={bookForm.copies} onChange={(e) => setBookForm({ ...bookForm, copies: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>&nbsp;</label>
              <button type="submit">{editingBook ? 'Update' : 'Add'} Book</button>
            </div>
          </form>
        )}
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>ISBN</th>
              <th>Copies</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((row) => (
              <tr key={rowId(row)}>
                <td>{row.title}</td>
                <td>{row.author}</td>
                <td>{row.isbn}</td>
                <td>{row.copies}</td>
                <td className="row-actions">
                  {!readOnly && (
                    <>
                      <button className="secondary" onClick={() => { setEditingBook(row); setBookForm(row); }}>Edit</button>
                      <button className="secondary" onClick={() => onDeleteBook(rowId(row))}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="topbar">
          <h2>Loans</h2>
          {editingLoan && !readOnly && <button className="ghost" onClick={() => { setEditingLoan(null); setLoanForm(emptyLoan); }}>Cancel edit</button>}
        </div>
        {!readOnly && (
          <form onSubmit={submitLoan} className="form-grid">
            {!editingLoan && (
              <>
                <div className="form-row">
                  <label>Book</label>
                  <select value={loanForm.book_id} onChange={(e) => setLoanForm({ ...loanForm, book_id: e.target.value })} required>
                    <option value="">Select book</option>
                    {books.map((b) => (
                      <option key={rowId(b)} value={rowId(b)}>{b.title}</option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <label>Student</label>
                  <select value={loanForm.student_id} onChange={(e) => setLoanForm({ ...loanForm, student_id: e.target.value })} required>
                    <option value="">Select student</option>
                    {students.map((s) => (
                      <option key={s.id || s._id} value={s.id || s._id}>{s.name} ({s.roll_no})</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <div className="form-row">
              <label>Issued On</label>
              <input type="date" value={loanForm.issued_on} onChange={(e) => setLoanForm({ ...loanForm, issued_on: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>Due On</label>
              <input type="date" value={loanForm.due_on} onChange={(e) => setLoanForm({ ...loanForm, due_on: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>Returned On</label>
              <input type="date" value={loanForm.returned_on || ''} onChange={(e) => setLoanForm({ ...loanForm, returned_on: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Status</label>
              <select value={loanForm.status || 'issued'} onChange={(e) => setLoanForm({ ...loanForm, status: e.target.value })}>
                <option value="issued">Issued</option>
                <option value="returned">Returned</option>
              </select>
            </div>
            <div className="form-row">
              <label>&nbsp;</label>
              <button type="submit">{editingLoan ? 'Update' : 'Issue'} Book</button>
            </div>
          </form>
        )}
        <table className="table">
          <thead>
            <tr>
              <th>Book</th>
              <th>Student</th>
              <th>Issued</th>
              <th>Due</th>
              <th>Returned</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((row) => (
              <tr key={rowId(row)}>
                <td>{row.book_title}</td>
                <td>{row.student_name} ({row.roll_no})</td>
                <td>{row.issued_on}</td>
                <td>{row.due_on}</td>
                <td>{row.returned_on || '-'}</td>
                <td>{row.status}</td>
                <td className="row-actions">
                  {!readOnly && (
                    <>
                      <button className="secondary" onClick={() => { setEditingLoan(row); setLoanForm({ issued_on: row.issued_on, due_on: row.due_on, returned_on: row.returned_on || '', status: row.status }); }}>Edit</button>
                      <button className="secondary" onClick={() => onDeleteLoan(rowId(row))}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Messages({ inbox, sent, recipients, onSend, readOnly }) {
  const empty = { to_user: '', subject: '', body: '' };
  const [form, setForm] = useState(empty);

  function handleSubmit(e) {
    e.preventDefault();
    onSend(form);
    setForm(empty);
  }

  return (
    <div className="grid">
      <div className="card">
        <div className="topbar">
          <h2>Send Message</h2>
        </div>
        {!readOnly && (
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-row">
              <label>Recipient</label>
              <select value={form.to_user} onChange={(e) => setForm({ ...form, to_user: e.target.value })} required>
                <option value="">Select recipient</option>
                {recipients.map((r) => (
                  <option key={rowId(r)} value={rowId(r)}>{r.email} ({r.role})</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Subject</label>
              <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            </div>
            <div className="form-row" style={{ gridColumn: '1 / -1' }}>
              <label>Message</label>
              <input value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
            </div>
            <div className="form-row">
              <label>&nbsp;</label>
              <button type="submit">Send</button>
            </div>
          </form>
        )}
      </div>
      <div className="card">
        <div className="topbar">
          <h2>Inbox</h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Message</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {inbox.map((row) => (
              <tr key={rowId(row)}>
                <td>{row.subject}</td>
                <td>{row.body}</td>
                <td>{row.created_at?.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <div className="topbar">
          <h2>Sent</h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Message</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {sent.map((row) => (
              <tr key={rowId(row)}>
                <td>{row.subject}</td>
                <td>{row.body}</td>
                <td>{row.created_at?.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Parents({ data, students, onCreate, onDelete }) {
  const empty = { email: '', password: '', name: '', phone: '', student_id: '' };
  const [form, setForm] = useState(empty);

  function handleSubmit(e) {
    e.preventDefault();
    onCreate(form);
    setForm(empty);
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Parents</h2>
      </div>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-row">
          <label>Email</label>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Password</label>
          <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        </div>
        <div className="form-row">
          <label>Student</label>
          <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
            <option value="">Select student</option>
            {students.map((s) => (
              <option key={s.id || s._id} value={s.id || s._id}>{s.name} ({s.roll_no})</option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <label>&nbsp;</label>
          <button type="submit">Create Parent</button>
        </div>
      </form>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Student</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.name}</td>
              <td>{row.user_email}</td>
              <td>{row.phone}</td>
              <td>{row.student_name} ({row.roll_no})</td>
              <td className="row-actions">
                <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Documents({ data, students, onUpload, onDelete, readOnly, canDelete }) {
  const empty = { student_id: '', name: '', type: 'application/pdf', file: null };
  const [form, setForm] = useState(empty);

  function handleFileChange(e) {
    const file = e.target.files[0];
    setForm({ ...form, file });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];
      await onUpload({
        student_id: form.student_id,
        name: form.name,
        type: form.type,
        content_base64: base64,
      });
      setForm(empty);
    };
    reader.readAsDataURL(form.file);
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Documents</h2>
      </div>
      {!readOnly && (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-row">
            <label>Student</label>
            <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id || s._id} value={s.id || s._id}>{s.name} ({s.roll_no})</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label>Document Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-row">
            <label>Type</label>
            <input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          </div>
          <div className="form-row">
            <label>File</label>
            <input type="file" onChange={handleFileChange} required />
          </div>
          <div className="form-row">
            <label>&nbsp;</label>
            <button type="submit">Upload</button>
          </div>
        </form>
      )}
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Uploaded</th>
            <th>Download</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.name}</td>
              <td>{row.type}</td>
              <td>{row.created_at?.slice(0, 10)}</td>
              <td><a className="report-link" href={`/api/documents/${rowId(row)}/download`}>Download</a></td>
              <td className="row-actions">
                {canDelete && <button className="secondary" onClick={() => onDelete(rowId(row))}>Delete</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ImportStudents({ onImport }) {
  const [csvText, setCsvText] = useState('name,roll_no,department,year,email,password\\n');

  function handleSubmit(e) {
    e.preventDefault();
    onImport(csvText);
  }

  return (
    <div className="card">
      <div className="topbar">
        <h2>Bulk Import Students</h2>
      </div>
      <form onSubmit={handleSubmit} className="grid">
        <textarea
          style={{ minHeight: '140px', padding: '12px', borderRadius: '12px', border: '1px solid var(--border)' }}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
        />
        <button type="submit">Import CSV</button>
      </form>
    </div>
  );
}

function Audit({ data }) {
  return (
    <div className="card">
      <div className="topbar">
        <h2>Audit Log</h2>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Entity</th>
            <th>Entity ID</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.action}</td>
              <td>{row.entity}</td>
              <td>{row.entity_id}</td>
              <td>{row.created_at?.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Activity({ data }) {
  return (
    <div className="card">
      <div className="topbar">
        <h2>Activity Feed</h2>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Entity</th>
            <th>Entity ID</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowId(row)}>
              <td>{row.action}</td>
              <td>{row.entity}</td>
              <td>{row.entity_id}</td>
              <td>{row.created_at?.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Reports({ isAdmin }) {
  if (!isAdmin) return null;
  return (
    <div className="card">
      <div className="topbar">
        <h2>Reports (CSV)</h2>
      </div>
      <div className="grid">
        <a className="report-link" href="/api/reports/students.csv">Download Students</a>
        <a className="report-link" href="/api/reports/attendance.csv">Download Attendance</a>
        <a className="report-link" href="/api/reports/grades.csv">Download Grades</a>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ students: 0, faculty: 0, courses: 0, enrollments: 0, attendance: 0, grades: 0, notifications: 0, timetable: 0, fees: 0, books: 0, loans: 0, messages: 0 });
  const [tab, setTab] = useState('students');
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [grades, setGrades] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [fees, setFees] = useState([]);
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [parents, setParents] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [audit, setAudit] = useState([]);
  const [activity, setActivity] = useState([]);
  const [studentQuery, setStudentQuery] = useState('');
  const [courseQuery, setCourseQuery] = useState('');
  const [error, setError] = useState('');
  const [globalQuery, setGlobalQuery] = useState('');
  const [globalResults, setGlobalResults] = useState({ students: [], courses: [], faculty: [] });

  async function fetchStudents(query) {
    const qs = query ? `?q=${encodeURIComponent(query)}` : '';
    const result = await api(`/api/students${qs}`);
    setStudents(result.data);
  }

  async function fetchCourses(query) {
    const qs = query ? `?q=${encodeURIComponent(query)}` : '';
    const result = await api(`/api/courses${qs}`);
    setCourses(result.data);
  }

  async function refreshAll() {
    try {
      const me = await api('/api/me');
      const isAdminUser = me.user.role === 'admin';
      const [dash, s, f, c, e, a, g, n, t, feeRows, bookRows, loanRows, inboxRows, sentRows, recipientRows, docRows, activityRows] = await Promise.all([
        api('/api/dashboard'),
        api(`/api/students${studentQuery ? `?q=${encodeURIComponent(studentQuery)}` : ''}`),
        api('/api/faculty'),
        api(`/api/courses${courseQuery ? `?q=${encodeURIComponent(courseQuery)}` : ''}`),
        api('/api/enrollments'),
        api('/api/attendance'),
        api('/api/grades'),
        api('/api/notifications'),
        api('/api/timetable'),
        api('/api/fees'),
        api('/api/books'),
        api('/api/loans'),
        api('/api/messages'),
        api('/api/messages/sent'),
        api('/api/messages/recipients'),
        api('/api/documents'),
        api('/api/activity'),
      ]);
      const [parentRows, auditRows] = await Promise.all([
        isAdminUser ? api('/api/parents') : Promise.resolve({ data: [] }),
        isAdminUser ? api('/api/audit') : Promise.resolve({ data: [] }),
      ]);
      setUser(me.user);
      setStats(dash);
      setStudents(s.data);
      setFaculty(f.data);
      setCourses(c.data);
      setEnrollments(e.data);
      setAttendance(a.data);
      setGrades(g.data);
      setNotifications(n.data);
      setTimetable(t.data);
      setFees(feeRows.data);
      setBooks(bookRows.data);
      setLoans(loanRows.data);
      setInbox(inboxRows.data);
      setSent(sentRows.data);
      setRecipients(recipientRows.data);
      setParents(parentRows.data);
      setDocuments(docRows.data);
      setAudit(auditRows.data);
      setActivity(activityRows.data);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogin() {
    await refreshAll();
  }

  async function handleLogout() {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }

  useEffect(() => {
    api('/api/me').then((res) => {
      setUser(res.user);
      refreshAll();
    }).catch(() => {
      setUser(null);
    });
  }, []);

  useEffect(() => {
    if (user) {
      fetchStudents(studentQuery).catch(() => {});
    }
  }, [studentQuery, user]);

  useEffect(() => {
    if (user) {
      fetchCourses(courseQuery).catch(() => {});
    }
  }, [courseQuery, user]);

  async function createStudent(data) {
    await api('/api/students', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateStudent(id, data) {
    await api(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteStudent(id) {
    await api(`/api/students/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createFaculty(data) {
    await api('/api/faculty', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateFaculty(id, data) {
    await api(`/api/faculty/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteFaculty(id) {
    await api(`/api/faculty/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createCourse(data) {
    await api('/api/courses', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateCourse(id, data) {
    await api(`/api/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteCourse(id) {
    await api(`/api/courses/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createEnrollment(data) {
    await api('/api/enrollments', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateEnrollment(id, data) {
    await api(`/api/enrollments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteEnrollment(id) {
    await api(`/api/enrollments/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createAttendance(data) {
    await api('/api/attendance', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateAttendance(id, data) {
    await api(`/api/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteAttendance(id) {
    await api(`/api/attendance/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createGrade(data) {
    await api('/api/grades', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateGrade(id, data) {
    await api(`/api/grades/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteGrade(id) {
    await api(`/api/grades/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createNotification(data) {
    await api('/api/notifications', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteNotification(id) {
    await api(`/api/notifications/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createTimetable(data) {
    await api('/api/timetable', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateTimetable(id, data) {
    await api(`/api/timetable/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteTimetable(id) {
    await api(`/api/timetable/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createFee(data) {
    await api('/api/fees', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateFee(id, data) {
    await api(`/api/fees/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteFee(id) {
    await api(`/api/fees/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createBook(data) {
    await api('/api/books', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateBook(id, data) {
    await api(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteBook(id) {
    await api(`/api/books/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function createLoan(data) {
    await api('/api/loans', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function updateLoan(id, data) {
    await api(`/api/loans/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteLoan(id) {
    await api(`/api/loans/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function sendMessage(data) {
    await api('/api/messages', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }

  async function createParent(data) {
    await api('/api/parents', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteParent(id) {
    await api(`/api/parents/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function uploadDocument(data) {
    await api('/api/documents', { method: 'POST', body: JSON.stringify(data) });
    refreshAll();
  }
  async function deleteDocument(id) {
    await api(`/api/documents/${id}`, { method: 'DELETE' });
    refreshAll();
  }

  async function importStudents(csvText) {
    await api('/api/import/students', { method: 'POST', body: JSON.stringify({ csv: csvText }) });
    refreshAll();
  }

  async function handleGlobalSearch(e) {
    e.preventDefault();
    if (!globalQuery) return;
    const results = await api(`/api/search?q=${encodeURIComponent(globalQuery)}`);
    setGlobalResults(results);
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const isAdmin = user.role === 'admin';
  const isStudent = user.role === 'student';
  const isParent = user.role === 'parent';
  const isStudentLike = isStudent || isParent;
  const adminOnlyReadOnly = !isAdmin;
  const messageReadOnly = false;

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-badge"></div>
            <div>
              <h1>Cosmos College</h1>
              <p>College Management</p>
            </div>
          </div>
          <div className="profile">
            <div className="profile-meta">
              <div className="profile-name">{user.email}</div>
              <div className="profile-role">{user.role}</div>
            </div>
            <button className="secondary" onClick={handleLogout}>Sign out</button>
          </div>
          <nav className="nav">
            <button className={tab === 'students' ? 'active' : ''} onClick={() => setTab('students')}>Students</button>
            <button className={tab === 'faculty' ? 'active' : ''} onClick={() => setTab('faculty')}>Faculty</button>
            <button className={tab === 'courses' ? 'active' : ''} onClick={() => setTab('courses')}>Courses</button>
            <button className={tab === 'enrollments' ? 'active' : ''} onClick={() => setTab('enrollments')}>Enrollments</button>
            <button className={tab === 'attendance' ? 'active' : ''} onClick={() => setTab('attendance')}>Attendance</button>
            <button className={tab === 'grades' ? 'active' : ''} onClick={() => setTab('grades')}>Grades</button>
            <button className={tab === 'notifications' ? 'active' : ''} onClick={() => setTab('notifications')}>Notifications</button>
            <button className={tab === 'timetable' ? 'active' : ''} onClick={() => setTab('timetable')}>Timetable</button>
            <button className={tab === 'fees' ? 'active' : ''} onClick={() => setTab('fees')}>Fees</button>
            <button className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}>Library</button>
          <button className={tab === 'messages' ? 'active' : ''} onClick={() => setTab('messages')}>Messages</button>
          <button className={tab === 'documents' ? 'active' : ''} onClick={() => setTab('documents')}>Documents</button>
          <button className={tab === 'activity' ? 'active' : ''} onClick={() => setTab('activity')}>Activity</button>
          {isAdmin && <button className={tab === 'parents' ? 'active' : ''} onClick={() => setTab('parents')}>Parents</button>}
            {isAdmin && <button className={tab === 'import' ? 'active' : ''} onClick={() => setTab('import')}>Import</button>}
            {isAdmin && <button className={tab === 'audit' ? 'active' : ''} onClick={() => setTab('audit')}>Audit</button>}
            {isAdmin && <button className={tab === 'reports' ? 'active' : ''} onClick={() => setTab('reports')}>Reports</button>}
          </nav>
        </aside>

        <div className="content">
          <header className="topbar">
            <div>
              <div className="page-title">Dashboard</div>
              <div className="page-subtitle">Welcome back, {user.email}</div>
            </div>
            <form className="search-inline" onSubmit={handleGlobalSearch}>
              <input
                placeholder="Global search..."
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
              <button className="secondary" type="submit">Search</button>
            </form>
          </header>

          {error && <div className="notice">{error}</div>}
          <Dashboard stats={stats} />
          {(globalResults.students.length || globalResults.courses.length || globalResults.faculty.length) && (
            <div className="card">
              <div className="topbar">
                <h2>Search Results</h2>
              </div>
              <div className="grid">
                <div>
                  <h3>Students</h3>
                  <ul>
                    {globalResults.students.map((s) => (
                      <li key={rowId(s)}>{s.name} ({s.roll_no})</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>Courses</h3>
                  <ul>
                    {globalResults.courses.map((c) => (
                      <li key={rowId(c)}>{c.code} - {c.title}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>Faculty</h3>
                  <ul>
                    {globalResults.faculty.map((f) => (
                      <li key={rowId(f)}>{f.name} ({f.employee_no})</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <section className="panel-stack">
            {tab === 'students' && (
              <Students
                data={students}
                onCreate={createStudent}
                onUpdate={updateStudent}
                onDelete={deleteStudent}
                readOnly={adminOnlyReadOnly}
                searchValue={studentQuery}
                onSearchChange={setStudentQuery}
                showSearch={!isStudentLike}
              />
            )}
            {tab === 'faculty' && (
              <Faculty data={faculty} onCreate={createFaculty} onUpdate={updateFaculty} onDelete={deleteFaculty} readOnly={adminOnlyReadOnly} />
            )}
            {tab === 'courses' && (
              <Courses
                data={courses}
                onCreate={createCourse}
                onUpdate={updateCourse}
                onDelete={deleteCourse}
                readOnly={adminOnlyReadOnly}
                searchValue={courseQuery}
                onSearchChange={setCourseQuery}
                showSearch={!isStudentLike}
              />
            )}
            {tab === 'enrollments' && (
              <Enrollments
                data={enrollments}
                students={students}
                courses={courses}
                onCreate={createEnrollment}
                onUpdate={updateEnrollment}
                onDelete={deleteEnrollment}
                readOnly={adminOnlyReadOnly}
              />
            )}
            {tab === 'attendance' && (
              <Attendance
                data={attendance}
                students={students}
                courses={courses}
                onCreate={createAttendance}
                onUpdate={updateAttendance}
                onDelete={deleteAttendance}
                readOnly={isStudentLike}
              />
            )}
            {tab === 'grades' && (
              <Grades
                data={grades}
                students={students}
                courses={courses}
                onCreate={createGrade}
                onUpdate={updateGrade}
                onDelete={deleteGrade}
                readOnly={isStudentLike}
              />
            )}
            {tab === 'notifications' && (
              <Notifications
                data={notifications}
                onCreate={createNotification}
                onDelete={deleteNotification}
                readOnly={isStudentLike}
                canDelete={isAdmin}
              />
            )}
            {tab === 'timetable' && (
              <Timetable
                data={timetable}
                courses={courses}
                onCreate={createTimetable}
                onUpdate={updateTimetable}
                onDelete={deleteTimetable}
                readOnly={!isAdmin}
              />
            )}
            {tab === 'fees' && (
              <Fees
                data={fees}
                students={students}
                onCreate={createFee}
                onUpdate={updateFee}
                onDelete={deleteFee}
                readOnly={!isAdmin}
              />
            )}
            {tab === 'library' && (
              <Library
                books={books}
                loans={loans}
                students={students}
                onCreateBook={createBook}
                onUpdateBook={updateBook}
                onDeleteBook={deleteBook}
                onCreateLoan={createLoan}
                onUpdateLoan={updateLoan}
                onDeleteLoan={deleteLoan}
                readOnly={!isAdmin}
              />
            )}
            {tab === 'messages' && (
              <Messages
                inbox={inbox}
                sent={sent}
                recipients={recipients}
                onSend={sendMessage}
                readOnly={messageReadOnly}
              />
            )}
        {tab === 'documents' && (
          <Documents
            data={documents}
            students={students}
            onUpload={uploadDocument}
            onDelete={deleteDocument}
            readOnly={isStudentLike}
            canDelete={isAdmin}
          />
        )}
        {tab === 'activity' && <Activity data={activity} />}
            {tab === 'parents' && isAdmin && (
              <Parents
                data={parents}
                students={students}
                onCreate={createParent}
                onDelete={deleteParent}
              />
            )}
            {tab === 'import' && isAdmin && <ImportStudents onImport={importStudents} />}
            {tab === 'audit' && isAdmin && <Audit data={audit} />}
            {tab === 'reports' && <Reports isAdmin={isAdmin} />}
          </section>
        </div>
      </div>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
