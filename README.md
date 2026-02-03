# College Management System (CampusOS)

Production-ready React + Node + MongoDB system with role-based access, attendance, grades, timetable, fees, library, messaging, documents, parents, audit logs, and reports.

## Prerequisites
- Node.js 18+
- MongoDB Atlas URI
- Gmail SMTP app password (for verification/reset emails)

## Environment
Create `.env` in `server/` (see `.env.example`).

Required:
- `MONGO_URI`
- `TOKEN_SECRET`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

## Install
```bash
cd /Users/deepak/Deepak/college-management/server
npm install
```

Optional for PDF exports:
```bash
npm install pdfkit
```

## Run
```bash
node /Users/deepak/Deepak/college-management/server/server.js
```
Open http://localhost:3000

## Default admin
- Email: admin@college.edu
- Password: admin123

## Docker
```bash
docker build -t campusos /Users/deepak/Deepak/college-management

docker run -p 3000:3000 --env-file /Users/deepak/Deepak/college-management/server/.env campusos
```

## Notes
- Documents are stored in `uploads/`
- Email verification required for non-admins
- Rate limiting is enabled on auth endpoints
