require('dotenv').config();
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOAD_DIR = path.join(ROOT, 'uploads');
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'dev-secret-change-me';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cms';
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || 'CampusOS <no-reply@campus.local>';

mongoose.set('strictQuery', true);

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const mailer = SMTP_USER && SMTP_PASS
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  password_salt: { type: String, required: true },
  role: { type: String, required: true, enum: ['admin', 'faculty', 'student', 'parent'] },
  email_verified: { type: Boolean, default: false },
  created_at: { type: String, required: true },
});

const studentSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true },
  roll_no: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  year: { type: Number, required: true },
  email: { type: String, required: true },
  created_at: { type: String, required: true },
});

const facultySchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true },
  employee_no: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  email: { type: String, required: true },
  created_at: { type: String, required: true },
});

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  department: { type: String, required: true },
  credits: { type: Number, required: true },
  semester: { type: Number, required: true },
  created_at: { type: String, required: true },
});

const enrollmentSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  status: { type: String, required: true, default: 'active' },
  grade: { type: String, default: null },
  created_at: { type: String, required: true },
});

enrollmentSchema.index({ student_id: 1, course_id: 1 }, { unique: true });

const attendanceSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  date: { type: String, required: true },
  status: { type: String, required: true, enum: ['present', 'absent', 'late'] },
  created_at: { type: String, required: true },
});

attendanceSchema.index({ student_id: 1, course_id: 1, date: 1 }, { unique: true });

const gradeSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  assessment: { type: String, required: true },
  score: { type: Number, required: true },
  grade: { type: String, required: true },
  term: { type: String, required: true },
  created_at: { type: String, required: true },
});

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  audience: { type: String, required: true, enum: ['all', 'students', 'faculty'] },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  created_at: { type: String, required: true },
});

const parentSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  created_at: { type: String, required: true },
});

const documentSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  file_path: { type: String, required: true },
  uploaded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  created_at: { type: String, required: true },
});

const auditSchema = new mongoose.Schema({
  actor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entity_id: { type: String, required: true },
  created_at: { type: String, required: true },
});

const resetSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token_hash: { type: String, required: true },
  expires_at: { type: Number, required: true },
  created_at: { type: String, required: true },
});

const verifySchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token_hash: { type: String, required: true },
  created_at: { type: String, required: true },
});

const timetableSchema = new mongoose.Schema({
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  day: { type: String, required: true, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
  start_time: { type: String, required: true },
  end_time: { type: String, required: true },
  room: { type: String, required: true },
  faculty_name: { type: String, required: true },
  department: { type: String, required: true },
  year: { type: Number, required: true },
  created_at: { type: String, required: true },
});

const feeSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  amount: { type: Number, required: true },
  due_date: { type: String, required: true },
  status: { type: String, required: true, enum: ['pending', 'paid'] },
  paid_on: { type: String, default: null },
  note: { type: String, default: '' },
  created_at: { type: String, required: true },
});

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true, unique: true },
  copies: { type: Number, required: true },
  created_at: { type: String, required: true },
});

const loanSchema = new mongoose.Schema({
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  issued_on: { type: String, required: true },
  due_on: { type: String, required: true },
  returned_on: { type: String, default: null },
  status: { type: String, required: true, enum: ['issued', 'returned'] },
  created_at: { type: String, required: true },
});

const messageSchema = new mongoose.Schema({
  from_user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to_user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  created_at: { type: String, required: true },
});

const User = mongoose.model('User', userSchema);
const Student = mongoose.model('Student', studentSchema);
const Faculty = mongoose.model('Faculty', facultySchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);
const Grade = mongoose.model('Grade', gradeSchema);
const Notification = mongoose.model('Notification', notificationSchema);
const Timetable = mongoose.model('Timetable', timetableSchema);
const Fee = mongoose.model('Fee', feeSchema);
const Book = mongoose.model('Book', bookSchema);
const Loan = mongoose.model('Loan', loanSchema);
const Message = mongoose.model('Message', messageSchema);
const Parent = mongoose.model('Parent', parentSchema);
const Document = mongoose.model('Document', documentSchema);
const AuditLog = mongoose.model('AuditLog', auditSchema);
const PasswordReset = mongoose.model('PasswordReset', resetSchema);
const EmailVerify = mongoose.model('EmailVerify', verifySchema);

const nowIso = () => new Date().toISOString();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, hash) {
  const compare = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(compare), Buffer.from(hash));
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64').replace(/=+$/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = padded.length % 4 === 0 ? 0 : 4 - (padded.length % 4);
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8');
}

function signToken(payloadObj) {
  const payload = base64UrlEncode(JSON.stringify(payloadObj));
  const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('hex');
  return `${payload}.${signature}`;
}

function verifyToken(token) {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  const data = JSON.parse(base64UrlDecode(payload));
  if (data.exp && Date.now() > data.exp) return null;
  return data;
}

function setCookie(res, name, value, options = {}) {
  const opts = {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    ...options,
  };
  let cookie = `${name}=${value}`;
  if (opts.maxAge !== undefined) cookie += `; Max-Age=${opts.maxAge}`;
  if (opts.httpOnly) cookie += '; HttpOnly';
  if (opts.sameSite) cookie += `; SameSite=${opts.sameSite}`;
  if (opts.secure) cookie += '; Secure';
  if (opts.path) cookie += `; Path=${opts.path}`;
  res.setHeader('Set-Cookie', cookie);
}

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  return header.split(';').reduce((acc, part) => {
    const [key, ...rest] = part.trim().split('=');
    acc[key] = rest.join('=');
    return acc;
  }, {});
}

function json(res, status, payload) {
  setSecurityHeaders(res);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function csv(res, filename, content) {
  setSecurityHeaders(res);
  res.writeHead(200, {
    'Content-Type': 'text/csv',
    'Content-Disposition': `attachment; filename="${filename}"`,
  });
  res.end(content);
}

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
}

function notFound(res) {
  json(res, 404, { error: 'Not found' });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (err) {
        reject(err);
      }
    });
  });
}

const rateBuckets = new Map();

function rateLimit(req, res, key, limit, windowMs) {
  const ip = req.socket.remoteAddress || 'unknown';
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const bucket = rateBuckets.get(bucketKey) || { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }
  bucket.count += 1;
  rateBuckets.set(bucketKey, bucket);
  if (bucket.count > limit) {
    json(res, 429, { error: 'Too many requests. Please try again later.' });
    return false;
  }
  return true;
}

function requireAuth(req, res) {
  const cookies = parseCookies(req);
  const token = cookies.cms_token;
  const data = verifyToken(token);
  if (!data) {
    json(res, 401, { error: 'Unauthorized' });
    return null;
  }
  return data;
}

function requireWriteAccess(auth, res) {
  if (!auth) return false;
  if (auth.role === 'student' || auth.role === 'parent') {
    json(res, 403, { error: 'Forbidden' });
    return false;
  }
  return true;
}

function requireAdmin(auth, res) {
  if (!auth) return false;
  if (auth.role !== 'admin') {
    json(res, 403, { error: 'Admin only' });
    return false;
  }
  return true;
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function getStudentForUser(userId) {
  if (!isValidId(userId)) return null;
  return Student.findOne({ user_id: userId });
}

async function getStudentForParent(userId) {
  if (!isValidId(userId)) return null;
  const parent = await Parent.findOne({ user_id: userId });
  if (!parent) return null;
  return Student.findById(parent.student_id);
}

async function logAudit(actorId, action, entity, entityId) {
  if (!actorId) return;
  await AuditLog.create({
    actor_id: actorId,
    action,
    entity,
    entity_id: String(entityId),
    created_at: nowIso(),
  });
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function sendEmail(to, subject, text) {
  if (!mailer) return;
  await mailer.sendMail({
    from: SMTP_FROM,
    to,
    subject,
    text,
  });
}

async function initAdmin() {
  const existing = await User.findOne({ email: 'admin@college.edu' });
  if (existing) return;
  const { salt, hash } = hashPassword('admin123');
  await User.create({
    email: 'admin@college.edu',
    password_hash: hash,
    password_salt: salt,
    role: 'admin',
    email_verified: true,
    created_at: nowIso(),
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname.startsWith('/api')) {
      if (req.method === 'POST' && url.pathname === '/api/auth/register') {
        if (!rateLimit(req, res, 'auth-register', 20, 15 * 60 * 1000)) return;
        const body = await readBody(req);
        const { email, password, role = 'student', name, roll_no, department, year } = body;
        if (!email || !password) return json(res, 400, { error: 'Email and password required' });
        if (!['admin', 'faculty', 'student'].includes(role)) return json(res, 400, { error: 'Invalid role' });
        if (role === 'student' && (!name || !roll_no || !department || !year)) {
          return json(res, 400, { error: 'Student profile fields required' });
        }
        const { salt, hash } = hashPassword(password);
        try {
          const user = await User.create({ email, password_hash: hash, password_salt: salt, role, created_at: nowIso() });
          if (role === 'student') {
            await Student.create({
              user_id: user._id,
              name,
              roll_no,
              department,
              year: Number(year),
              email,
              created_at: nowIso(),
            });
          }
          const token = crypto.randomBytes(16).toString('hex');
          await EmailVerify.create({ user_id: user._id, token_hash: hashToken(token), created_at: nowIso() });
          await sendEmail(
            email,
            'Verify your CampusOS account',
            `Your verification token is: ${token}\n\nEnter this token in the Verify Email form on the login screen.`
          );
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Email already exists' });
          return json(res, 400, { error: 'Failed to register' });
        }
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/login') {
        if (!rateLimit(req, res, 'auth-login', 30, 10 * 60 * 1000)) return;
        const body = await readBody(req);
        const { email, password } = body;
        if (!email || !password) return json(res, 400, { error: 'Email and password required' });
        const user = await User.findOne({ email });
        if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
          return json(res, 401, { error: 'Invalid credentials' });
        }
        if (!user.email_verified && user.role !== 'admin') {
          return json(res, 403, { error: 'Email not verified' });
        }
        const token = signToken({ userId: user._id, role: user.role, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 });
        setCookie(res, 'cms_token', token, { maxAge: 60 * 60 * 24 * 7 });
        return json(res, 200, { ok: true, role: user.role, email: user.email, email_verified: user.email_verified });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
        setCookie(res, 'cms_token', '', { maxAge: 0 });
        return json(res, 200, { ok: true });
      }

      if (req.method === 'GET' && url.pathname === '/api/me') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const user = await User.findById(auth.userId).select('email role email_verified');
        return json(res, 200, { user });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/verify') {
        if (!rateLimit(req, res, 'auth-verify', 20, 15 * 60 * 1000)) return;
        const body = await readBody(req);
        const { token } = body;
        if (!token) return json(res, 400, { error: 'Token required' });
        const tokenHash = hashToken(token);
        const record = await EmailVerify.findOne({ token_hash: tokenHash });
        if (!record) return json(res, 400, { error: 'Invalid token' });
        await User.findByIdAndUpdate(record.user_id, { email_verified: true });
        await EmailVerify.deleteMany({ user_id: record.user_id });
        return json(res, 200, { ok: true });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/verify-request') {
        if (!rateLimit(req, res, 'auth-verify-request', 10, 15 * 60 * 1000)) return;
        const body = await readBody(req);
        const { email } = body;
        if (!email) return json(res, 400, { error: 'Email required' });
        const user = await User.findOne({ email });
        if (!user) return json(res, 200, { ok: true });
        const token = crypto.randomBytes(16).toString('hex');
        await EmailVerify.create({ user_id: user._id, token_hash: hashToken(token), created_at: nowIso() });
        await sendEmail(
          email,
          'Verify your CampusOS account',
          `Your verification token is: ${token}\n\nEnter this token in the Verify Email form on the login screen.`
        );
        return json(res, 200, { ok: true });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/reset-request') {
        if (!rateLimit(req, res, 'auth-reset-request', 10, 15 * 60 * 1000)) return;
        const body = await readBody(req);
        const { email } = body;
        if (!email) return json(res, 400, { error: 'Email required' });
        const user = await User.findOne({ email });
        if (!user) return json(res, 200, { ok: true });
        const token = crypto.randomBytes(20).toString('hex');
        await PasswordReset.create({
          user_id: user._id,
          token_hash: hashToken(token),
          expires_at: Date.now() + 1000 * 60 * 30,
          created_at: nowIso(),
        });
        await sendEmail(
          email,
          'CampusOS password reset',
          `Your reset token is: ${token}\n\nUse this token in the Reset Password form.`
        );
        return json(res, 200, { ok: true });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/reset-confirm') {
        if (!rateLimit(req, res, 'auth-reset-confirm', 10, 15 * 60 * 1000)) return;
        const body = await readBody(req);
        const { token, new_password } = body;
        if (!token || !new_password) return json(res, 400, { error: 'Token and new password required' });
        const tokenHash = hashToken(token);
        const record = await PasswordReset.findOne({ token_hash: tokenHash });
        if (!record || record.expires_at < Date.now()) return json(res, 400, { error: 'Token expired' });
        const { salt, hash } = hashPassword(new_password);
        await User.findByIdAndUpdate(record.user_id, { password_salt: salt, password_hash: hash });
        await PasswordReset.deleteMany({ user_id: record.user_id });
        return json(res, 200, { ok: true });
      }

      if (req.method === 'GET' && url.pathname === '/api/dashboard') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) {
            return json(res, 200, { students: 0, faculty: 0, courses: 0, enrollments: 0, attendance: 0, grades: 0, notifications: 0, timetable: 0, fees: 0, books: 0, loans: 0, messages: 0 });
          }
          const [enrollments, attendance, grades, notifications, fees, loans, messages, timetable, books] = await Promise.all([
            Enrollment.countDocuments({ student_id: student._id }),
            Attendance.countDocuments({ student_id: student._id }),
            Grade.countDocuments({ student_id: student._id }),
            Notification.countDocuments({ audience: { $in: ['all', 'students'] } }),
            Fee.countDocuments({ student_id: student._id }),
            Loan.countDocuments({ student_id: student._id }),
            Message.countDocuments({ to_user: auth.userId }),
            Timetable.countDocuments({ department: student.department, year: student.year }),
            Book.countDocuments(),
          ]);
          return json(res, 200, { students: 1, faculty: 0, courses: 0, enrollments, attendance, grades, notifications, timetable, fees, books, loans, messages });
        }
        const [students, faculty, courses, enrollments, attendance, grades, notifications, timetable, fees, books, loans, messages] = await Promise.all([
          Student.countDocuments(),
          Faculty.countDocuments(),
          Course.countDocuments(),
          Enrollment.countDocuments(),
          Attendance.countDocuments(),
          Grade.countDocuments(),
          Notification.countDocuments(),
          Timetable.countDocuments(),
          Fee.countDocuments(),
          Book.countDocuments(),
          Loan.countDocuments(),
          Message.countDocuments(),
        ]);
        return json(res, 200, { students, faculty, courses, enrollments, attendance, grades, notifications, timetable, fees, books, loans, messages });
      }

      // Students
      if (url.pathname === '/api/students' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        if (auth.role === 'student' || auth.role === 'parent') {
          const own = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          return json(res, 200, { data: own ? [own] : [] });
        }
        const q = url.searchParams.get('q');
        const filter = q
          ? {
              $or: [
                { name: new RegExp(q, 'i') },
                { roll_no: new RegExp(q, 'i') },
                { email: new RegExp(q, 'i') },
                { department: new RegExp(q, 'i') },
              ],
            }
          : {};
        const rows = await Student.find(filter).sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/students' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { name, roll_no, department, year, email } = body;
        if (!name || !roll_no || !department || !year || !email) {
          return json(res, 400, { error: 'Missing fields' });
        }
        try {
          const created = await Student.create({ name, roll_no, department, year: Number(year), email, created_at: nowIso() });
          await logAudit(auth.userId, 'create', 'student', created._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Roll number already exists' });
          return json(res, 400, { error: 'Failed to create student' });
        }
      }
      if (url.pathname.startsWith('/api/students/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { name, roll_no, department, year, email } = body;
        await Student.findByIdAndUpdate(id, { name, roll_no, department, year: Number(year), email });
        await logAudit(auth.userId, 'update', 'student', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/students/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Student.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'student', id);
        return json(res, 200, { ok: true });
      }

      // Faculty
      if (url.pathname === '/api/faculty' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const rows = await Faculty.find().sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/faculty' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { name, employee_no, department, email } = body;
        if (!name || !employee_no || !department || !email) {
          return json(res, 400, { error: 'Missing fields' });
        }
        try {
          const created = await Faculty.create({ name, employee_no, department, email, created_at: nowIso() });
          await logAudit(auth.userId, 'create', 'faculty', created._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Employee number already exists' });
          return json(res, 400, { error: 'Failed to create faculty' });
        }
      }
      if (url.pathname.startsWith('/api/faculty/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { name, employee_no, department, email } = body;
        await Faculty.findByIdAndUpdate(id, { name, employee_no, department, email });
        await logAudit(auth.userId, 'update', 'faculty', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/faculty/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Faculty.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'faculty', id);
        return json(res, 200, { ok: true });
      }

      // Courses
      if (url.pathname === '/api/courses' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const q = url.searchParams.get('q');
        const filter = q
          ? {
              $or: [
                { code: new RegExp(q, 'i') },
                { title: new RegExp(q, 'i') },
                { department: new RegExp(q, 'i') },
              ],
            }
          : {};
        const rows = await Course.find(filter).sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/courses' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { code, title, department, credits, semester } = body;
        if (!code || !title || !department || !credits || !semester) {
          return json(res, 400, { error: 'Missing fields' });
        }
        try {
          const created = await Course.create({ code, title, department, credits: Number(credits), semester: Number(semester), created_at: nowIso() });
          await logAudit(auth.userId, 'create', 'course', created._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Course code already exists' });
          return json(res, 400, { error: 'Failed to create course' });
        }
      }
      if (url.pathname.startsWith('/api/courses/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { code, title, department, credits, semester } = body;
        await Course.findByIdAndUpdate(id, { code, title, department, credits: Number(credits), semester: Number(semester) });
        await logAudit(auth.userId, 'update', 'course', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/courses/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Course.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'course', id);
        return json(res, 200, { ok: true });
      }

      // Enrollments
      if (url.pathname === '/api/enrollments' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let matchStage = null;
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          matchStage = { $match: { student_id: student._id } };
        }
        const pipeline = [
          ...(matchStage ? [matchStage] : []),
          { $sort: { created_at: -1 } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $lookup: { from: 'courses', localField: 'course_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$student' },
          { $unwind: '$course' },
          {
            $project: {
              status: 1,
              grade: 1,
              created_at: 1,
              student_name: '$student.name',
              roll_no: '$student.roll_no',
              course_code: '$course.code',
              course_title: '$course.title',
            },
          },
        ];
        const rows = await Enrollment.aggregate(pipeline);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/enrollments' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { student_id, course_id, status, grade } = body;
        if (!student_id || !course_id) return json(res, 400, { error: 'Missing fields' });
        if (!isValidId(student_id) || !isValidId(course_id)) return json(res, 400, { error: 'Invalid id' });
        try {
          const created = await Enrollment.create({
            student_id,
            course_id,
            status: status || 'active',
            grade: grade || null,
            created_at: nowIso(),
          });
          await logAudit(auth.userId, 'create', 'enrollment', created._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Enrollment already exists' });
          return json(res, 400, { error: 'Failed to create enrollment' });
        }
      }
      if (url.pathname.startsWith('/api/enrollments/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { status, grade } = body;
        await Enrollment.findByIdAndUpdate(id, { status: status || 'active', grade: grade || null });
        await logAudit(auth.userId, 'update', 'enrollment', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/enrollments/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Enrollment.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'enrollment', id);
        return json(res, 200, { ok: true });
      }

      // Attendance
      if (url.pathname === '/api/attendance' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let matchStage = null;
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          matchStage = { $match: { student_id: student._id } };
        }
        const pipeline = [
          ...(matchStage ? [matchStage] : []),
          { $sort: { date: -1 } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $lookup: { from: 'courses', localField: 'course_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$student' },
          { $unwind: '$course' },
          {
            $project: {
              date: 1,
              status: 1,
              created_at: 1,
              student_name: '$student.name',
              roll_no: '$student.roll_no',
              course_code: '$course.code',
              course_title: '$course.title',
            },
          },
        ];
        const rows = await Attendance.aggregate(pipeline);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/attendance' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const body = await readBody(req);
        const { student_id, course_id, date, status } = body;
        if (!student_id || !course_id || !date || !status) return json(res, 400, { error: 'Missing fields' });
        if (!isValidId(student_id) || !isValidId(course_id)) return json(res, 400, { error: 'Invalid id' });
        try {
          const created = await Attendance.create({
            student_id,
            course_id,
            date,
            status,
            created_at: nowIso(),
          });
          await logAudit(auth.userId, 'create', 'attendance', created._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Attendance already marked' });
          return json(res, 400, { error: 'Failed to create attendance' });
        }
      }
      if (url.pathname.startsWith('/api/attendance/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { status } = body;
        await Attendance.findByIdAndUpdate(id, { status });
        await logAudit(auth.userId, 'update', 'attendance', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/attendance/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Attendance.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'attendance', id);
        return json(res, 200, { ok: true });
      }

      // Grades
      if (url.pathname === '/api/grades' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let matchStage = null;
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          matchStage = { $match: { student_id: student._id } };
        }
        const pipeline = [
          ...(matchStage ? [matchStage] : []),
          { $sort: { created_at: -1 } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $lookup: { from: 'courses', localField: 'course_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$student' },
          { $unwind: '$course' },
          {
            $project: {
              assessment: 1,
              score: 1,
              grade: 1,
              term: 1,
              created_at: 1,
              student_name: '$student.name',
              roll_no: '$student.roll_no',
              course_code: '$course.code',
              course_title: '$course.title',
            },
          },
        ];
        const rows = await Grade.aggregate(pipeline);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/grades' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const body = await readBody(req);
        const { student_id, course_id, assessment, score, grade, term } = body;
        if (!student_id || !course_id || !assessment || score === undefined || !grade || !term) {
          return json(res, 400, { error: 'Missing fields' });
        }
        if (!isValidId(student_id) || !isValidId(course_id)) return json(res, 400, { error: 'Invalid id' });
        await Grade.create({
          student_id,
          course_id,
          assessment,
          score: Number(score),
          grade,
          term,
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'grade', `${student_id}-${course_id}-${assessment}`);
        return json(res, 201, { ok: true });
      }
      if (url.pathname.startsWith('/api/grades/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { assessment, score, grade, term } = body;
        await Grade.findByIdAndUpdate(id, { assessment, score: Number(score), grade, term });
        await logAudit(auth.userId, 'update', 'grade', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/grades/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Grade.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'grade', id);
        return json(res, 200, { ok: true });
      }

      // Notifications
      if (url.pathname === '/api/notifications' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let audienceFilter = {};
        if (auth.role === 'student' || auth.role === 'parent') audienceFilter = { audience: { $in: ['all', 'students'] } };
        if (auth.role === 'faculty') audienceFilter = { audience: { $in: ['all', 'faculty'] } };
        const rows = await Notification.find(audienceFilter).sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/notifications' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const body = await readBody(req);
        const { title, message, audience } = body;
        if (!title || !message || !audience) return json(res, 400, { error: 'Missing fields' });
        await Notification.create({
          title,
          message,
          audience,
          created_by: auth.userId,
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'notification', title);
        return json(res, 201, { ok: true });
      }
      if (url.pathname.startsWith('/api/notifications/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Notification.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'notification', id);
        return json(res, 200, { ok: true });
      }

      // Timetable
      if (url.pathname === '/api/timetable' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let filter = {};
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          filter = { department: student.department, year: student.year };
        }
        const rows = await Timetable.aggregate([
          { $match: filter },
          { $sort: { day: 1, start_time: 1 } },
          { $lookup: { from: 'courses', localField: 'course_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          { $project: { course_id: 1, day: 1, start_time: 1, end_time: 1, room: 1, faculty_name: 1, department: 1, year: 1, course_code: '$course.code', course_title: '$course.title' } },
        ]);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/timetable' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { course_id, day, start_time, end_time, room, faculty_name, department, year } = body;
        if (!course_id || !day || !start_time || !end_time || !room || !faculty_name || !department || !year) {
          return json(res, 400, { error: 'Missing fields' });
        }
        if (!isValidId(course_id)) return json(res, 400, { error: 'Invalid id' });
        await Timetable.create({
          course_id,
          day,
          start_time,
          end_time,
          room,
          faculty_name,
          department,
          year: Number(year),
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'timetable', course_id);
        return json(res, 201, { ok: true });
      }
      if (url.pathname.startsWith('/api/timetable/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { day, start_time, end_time, room, faculty_name, department, year } = body;
        await Timetable.findByIdAndUpdate(id, { day, start_time, end_time, room, faculty_name, department, year: Number(year) });
        await logAudit(auth.userId, 'update', 'timetable', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/timetable/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Timetable.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'timetable', id);
        return json(res, 200, { ok: true });
      }

      // Fees
      if (url.pathname === '/api/fees' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let filter = {};
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          filter = { student_id: student._id };
        }
        const rows = await Fee.aggregate([
          { $match: filter },
          { $sort: { due_date: -1 } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $unwind: '$student' },
          { $project: { amount: 1, due_date: 1, status: 1, paid_on: 1, note: 1, student_name: '$student.name', roll_no: '$student.roll_no' } },
        ]);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/fees' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { student_id, amount, due_date, status, paid_on, note } = body;
        if (!student_id || amount === undefined || !due_date || !status) return json(res, 400, { error: 'Missing fields' });
        if (!isValidId(student_id)) return json(res, 400, { error: 'Invalid id' });
        await Fee.create({
          student_id,
          amount: Number(amount),
          due_date,
          status,
          paid_on: paid_on || null,
          note: note || '',
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'fee', student_id);
        return json(res, 201, { ok: true });
      }
      if (url.pathname.startsWith('/api/fees/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { amount, due_date, status, paid_on, note } = body;
        await Fee.findByIdAndUpdate(id, { amount: Number(amount), due_date, status, paid_on: paid_on || null, note: note || '' });
        await logAudit(auth.userId, 'update', 'fee', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/fees/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Fee.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'fee', id);
        return json(res, 200, { ok: true });
      }

      // Library
      if (url.pathname === '/api/books' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const rows = await Book.find().sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/books' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { title, author, isbn, copies } = body;
        if (!title || !author || !isbn || !copies) return json(res, 400, { error: 'Missing fields' });
        try {
          const created = await Book.create({ title, author, isbn, copies: Number(copies), created_at: nowIso() });
          await logAudit(auth.userId, 'create', 'book', created._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'ISBN already exists' });
          return json(res, 400, { error: 'Failed to add book' });
        }
      }
      if (url.pathname.startsWith('/api/books/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { title, author, isbn, copies } = body;
        await Book.findByIdAndUpdate(id, { title, author, isbn, copies: Number(copies) });
        await logAudit(auth.userId, 'update', 'book', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/books/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Book.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'book', id);
        return json(res, 200, { ok: true });
      }

      if (url.pathname === '/api/loans' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let filter = {};
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          filter = { student_id: student._id };
        }
        const rows = await Loan.aggregate([
          { $match: filter },
          { $sort: { issued_on: -1 } },
          { $lookup: { from: 'books', localField: 'book_id', foreignField: '_id', as: 'book' } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $unwind: '$book' },
          { $unwind: '$student' },
          { $project: { issued_on: 1, due_on: 1, returned_on: 1, status: 1, book_title: '$book.title', student_name: '$student.name', roll_no: '$student.roll_no' } },
        ]);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/loans' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { book_id, student_id, issued_on, due_on } = body;
        if (!book_id || !student_id || !issued_on || !due_on) return json(res, 400, { error: 'Missing fields' });
        if (!isValidId(book_id) || !isValidId(student_id)) return json(res, 400, { error: 'Invalid id' });
        await Loan.create({
          book_id,
          student_id,
          issued_on,
          due_on,
          returned_on: null,
          status: 'issued',
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'loan', book_id);
        return json(res, 201, { ok: true });
      }
      if (url.pathname.startsWith('/api/loans/') && req.method === 'PUT') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const body = await readBody(req);
        const { returned_on, status, issued_on, due_on } = body;
        await Loan.findByIdAndUpdate(id, {
          returned_on: returned_on || null,
          status: status || 'issued',
          issued_on: issued_on || undefined,
          due_on: due_on || undefined,
        });
        await logAudit(auth.userId, 'update', 'loan', id);
        return json(res, 200, { ok: true });
      }
      if (url.pathname.startsWith('/api/loans/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        await Loan.findByIdAndDelete(id);
        await logAudit(auth.userId, 'delete', 'loan', id);
        return json(res, 200, { ok: true });
      }

      // Messaging
      if (url.pathname === '/api/messages' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const rows = await Message.find({ to_user: auth.userId }).sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/messages/sent' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const rows = await Message.find({ from_user: auth.userId }).sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/messages/recipients' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        if (auth.role === 'student' || auth.role === 'parent') {
          const admins = await User.find({ role: 'admin' }).select('email role');
          return json(res, 200, { data: admins });
        }
        const students = await User.find({ role: 'student' }).select('email role');
        return json(res, 200, { data: students });
      }
      if (url.pathname === '/api/messages' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const body = await readBody(req);
        let { to_user, subject, body: messageBody } = body;
        if (!subject || !messageBody) return json(res, 400, { error: 'Missing fields' });
        if (auth.role === 'student' || auth.role === 'parent') {
          const admin = await User.findOne({ role: 'admin' });
          if (!admin) return json(res, 400, { error: 'No admin recipient' });
          to_user = admin._id.toString();
        }
        if (!to_user || !isValidId(to_user)) return json(res, 400, { error: 'Invalid recipient' });
        await Message.create({
          from_user: auth.userId,
          to_user,
          subject,
          body: messageBody,
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'message', to_user);
        return json(res, 201, { ok: true });
      }

      // Parents (admin only)
      if (url.pathname === '/api/parents' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const rows = await Parent.aggregate([
          { $sort: { created_at: -1 } },
          { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: 'user' } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $unwind: '$user' },
          { $unwind: '$student' },
          { $project: { name: 1, phone: 1, created_at: 1, user_email: '$user.email', student_name: '$student.name', roll_no: '$student.roll_no' } },
        ]);
        return json(res, 200, { data: rows.map((row) => ({ ...row, id: row._id })) });
      }
      if (url.pathname === '/api/parents' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { email, password, name, phone, student_id } = body;
        if (!email || !password || !name || !phone || !student_id) return json(res, 400, { error: 'Missing fields' });
        if (!isValidId(student_id)) return json(res, 400, { error: 'Invalid student id' });
        const { salt, hash } = hashPassword(password);
        try {
          const user = await User.create({
            email,
            password_hash: hash,
            password_salt: salt,
            role: 'parent',
            email_verified: true,
            created_at: nowIso(),
          });
          const parent = await Parent.create({ user_id: user._id, student_id, name, phone, created_at: nowIso() });
          await logAudit(auth.userId, 'create', 'parent', parent._id);
          return json(res, 201, { ok: true });
        } catch (err) {
          if (err.code === 11000) return json(res, 400, { error: 'Email already exists' });
          return json(res, 400, { error: 'Failed to create parent' });
        }
      }
      if (url.pathname.startsWith('/api/parents/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const parent = await Parent.findByIdAndDelete(id);
        if (parent) {
          await User.findByIdAndDelete(parent.user_id);
          await logAudit(auth.userId, 'delete', 'parent', id);
        }
        return json(res, 200, { ok: true });
      }

      // Documents (base64 upload)
      if (url.pathname === '/api/documents' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        let filter = {};
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student) return json(res, 200, { data: [] });
          filter = { student_id: student._id };
        }
        const rows = await Document.find(filter).sort({ created_at: -1 });
        return json(res, 200, { data: rows });
      }
      if (url.pathname === '/api/documents' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireWriteAccess(auth, res)) return;
        const body = await readBody(req);
        const { student_id, name, type, content_base64 } = body;
        if (!student_id || !name || !type || !content_base64) return json(res, 400, { error: 'Missing fields' });
        if (!isValidId(student_id)) return json(res, 400, { error: 'Invalid student id' });
        const buffer = Buffer.from(content_base64, 'base64');
        const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.bin`;
        const filePath = path.join(UPLOAD_DIR, fileName);
        fs.writeFileSync(filePath, buffer);
        const doc = await Document.create({
          student_id,
          name,
          type,
          file_path: fileName,
          uploaded_by: auth.userId,
          created_at: nowIso(),
        });
        await logAudit(auth.userId, 'create', 'document', doc._id);
        return json(res, 201, { ok: true });
      }
      if (url.pathname.startsWith('/api/documents/') && url.pathname.endsWith('/download') && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const id = url.pathname.split('/')[3];
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const doc = await Document.findById(id);
        if (!doc) return json(res, 404, { error: 'Not found' });
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          if (!student || String(student._id) !== String(doc.student_id)) return json(res, 403, { error: 'Forbidden' });
        }
        const filePath = path.join(UPLOAD_DIR, doc.file_path);
        res.writeHead(200, { 'Content-Type': doc.type });
        fs.createReadStream(filePath).pipe(res);
        return;
      }
      if (url.pathname.startsWith('/api/documents/') && req.method === 'DELETE') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const id = url.pathname.split('/').pop();
        if (!isValidId(id)) return json(res, 400, { error: 'Invalid id' });
        const doc = await Document.findByIdAndDelete(id);
        if (doc) {
          const filePath = path.join(UPLOAD_DIR, doc.file_path);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          await logAudit(auth.userId, 'delete', 'document', id);
        }
        return json(res, 200, { ok: true });
      }

      // Bulk import
      if (url.pathname === '/api/import/students' && req.method === 'POST') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const body = await readBody(req);
        const { csv: csvText } = body;
        if (!csvText) return json(res, 400, { error: 'CSV required' });
        const lines = csvText.trim().split('\n');
        const [header, ...rows] = lines;
        const cols = header.split(',').map((c) => c.trim());
        const created = [];
        for (const line of rows) {
          const values = line.split(',').map((v) => v.trim());
          const record = Object.fromEntries(cols.map((c, i) => [c, values[i]]));
          if (!record.email || !record.name || !record.roll_no || !record.department || !record.year) continue;
          const { salt, hash } = hashPassword(record.password || 'student123');
          try {
            const user = await User.create({
              email: record.email,
              password_hash: hash,
              password_salt: salt,
              role: 'student',
              email_verified: true,
              created_at: nowIso(),
            });
            const student = await Student.create({
              user_id: user._id,
              name: record.name,
              roll_no: record.roll_no,
              department: record.department,
              year: Number(record.year),
              email: record.email,
              created_at: nowIso(),
            });
            created.push(student._id);
            await logAudit(auth.userId, 'create', 'student', student._id);
          } catch (err) {
            continue;
          }
        }
        return json(res, 200, { ok: true, created: created.length });
      }

      // Audit logs
      if (url.pathname === '/api/audit' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const rows = await AuditLog.find().sort({ created_at: -1 }).limit(200);
        return json(res, 200, { data: rows });
      }

      // Reports (CSV)
      if (url.pathname === '/api/reports/students.csv' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const rows = await Student.find().sort({ created_at: -1 });
        const header = 'name,roll_no,department,year,email,created_at';
        const lines = rows.map((r) => `${r.name},${r.roll_no},${r.department},${r.year},${r.email},${r.created_at}`);
        return csv(res, 'students.csv', [header, ...lines].join('\n'));
      }
      if (url.pathname === '/api/reports/attendance.csv' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const rows = await Attendance.aggregate([
          { $sort: { date: -1 } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $lookup: { from: 'courses', localField: 'course_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$student' },
          { $unwind: '$course' },
          {
            $project: {
              date: 1,
              status: 1,
              student_name: '$student.name',
              roll_no: '$student.roll_no',
              course_code: '$course.code',
              course_title: '$course.title',
            },
          },
        ]);
        const header = 'date,status,student_name,roll_no,course_code,course_title';
        const lines = rows.map((r) => `${r.date},${r.status},${r.student_name},${r.roll_no},${r.course_code},${r.course_title}`);
        return csv(res, 'attendance.csv', [header, ...lines].join('\n'));
      }
      if (url.pathname === '/api/reports/grades.csv' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        const rows = await Grade.aggregate([
          { $sort: { created_at: -1 } },
          { $lookup: { from: 'students', localField: 'student_id', foreignField: '_id', as: 'student' } },
          { $lookup: { from: 'courses', localField: 'course_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$student' },
          { $unwind: '$course' },
          {
            $project: {
              assessment: 1,
              score: 1,
              grade: 1,
              term: 1,
              student_name: '$student.name',
              roll_no: '$student.roll_no',
              course_code: '$course.code',
              course_title: '$course.title',
            },
          },
        ]);
        const header = 'assessment,score,grade,term,student_name,roll_no,course_code,course_title';
        const lines = rows.map((r) => `${r.assessment},${r.score},${r.grade},${r.term},${r.student_name},${r.roll_no},${r.course_code},${r.course_title}`);
        return csv(res, 'grades.csv', [header, ...lines].join('\n'));
      }

      // Reports (PDF)
      if (url.pathname === '/api/reports/students.pdf' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!requireAdmin(auth, res)) return;
        let PDFDocument;
        try {
          PDFDocument = require('pdfkit');
        } catch (err) {
          return json(res, 501, { error: 'PDF export requires pdfkit. Run: npm install pdfkit' });
        }
        const rows = await Student.find().sort({ created_at: -1 });
        const doc = new PDFDocument({ margin: 36 });
        setSecurityHeaders(res);
        res.writeHead(200, { 'Content-Type': 'application/pdf' });
        doc.pipe(res);
        doc.fontSize(18).text('Students Report');
        doc.moveDown();
        rows.forEach((r) => {
          doc.fontSize(11).text(`${r.name} | ${r.roll_no} | ${r.department} | Year ${r.year} | ${r.email}`);
        });
        doc.end();
        return;
      }

      // Global search
      if (url.pathname === '/api/search' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const q = url.searchParams.get('q');
        if (!q) return json(res, 200, { students: [], courses: [], faculty: [] });
        if (auth.role === 'student' || auth.role === 'parent') {
          const student = auth.role === 'student'
            ? await getStudentForUser(auth.userId)
            : await getStudentForParent(auth.userId);
          return json(res, 200, { students: student ? [student] : [], courses: [], faculty: [] });
        }
        const [students, courses, faculty] = await Promise.all([
          Student.find({ $or: [{ name: new RegExp(q, 'i') }, { roll_no: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }] }).limit(10),
          Course.find({ $or: [{ code: new RegExp(q, 'i') }, { title: new RegExp(q, 'i') }] }).limit(10),
          Faculty.find({ $or: [{ name: new RegExp(q, 'i') }, { employee_no: new RegExp(q, 'i') }] }).limit(10),
        ]);
        return json(res, 200, { students, courses, faculty });
      }

      // Activity feed
      if (url.pathname === '/api/activity' && req.method === 'GET') {
        const auth = requireAuth(req, res);
        if (!auth) return;
        const filter = auth.role === 'admin' ? {} : { actor_id: auth.userId };
        const rows = await AuditLog.find(filter).sort({ created_at: -1 }).limit(50);
        return json(res, 200, { data: rows });
      }

      return notFound(res);
    }

    // Static files
    let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
    const safePath = path.normalize(filePath).replace(/^\.\.(\/|\\)/, '');
    const absolutePath = path.join(PUBLIC_DIR, safePath);

    if (!absolutePath.startsWith(PUBLIC_DIR)) {
      return notFound(res);
    }

    fs.readFile(absolutePath, (err, content) => {
      if (err) {
        // SPA fallback
        fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (fallbackErr, fallbackContent) => {
          if (fallbackErr) return notFound(res);
          setSecurityHeaders(res);
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(fallbackContent);
        });
        return;
      }
      const ext = path.extname(absolutePath).toLowerCase();
      const types = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
      };
      setSecurityHeaders(res);
      res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
      res.end(content);
    });
  } catch (err) {
    json(res, 500, { error: 'Server error', detail: err.message });
  }
});

async function start() {
  await mongoose.connect(MONGO_URI);
  await initAdmin();
  server.listen(PORT, () => {
    console.log(`College Management System running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
