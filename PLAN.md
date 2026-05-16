# MyResult Platform — Complete Technical Blueprint

## Stack Decisions (Confirmed)

| Layer | Choice | Reason |
|-------|--------|--------|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR for SEO on result pages, ISR for caching |
| Styling | Tailwind CSS + shadcn/ui | Fast, accessible, composable |
| State | React Context + SWR | Lightweight, built-in caching |
| Backend | Node.js + Express + TypeScript | Familiar, excellent ecosystem |
| ORM | Prisma | Type-safe, migrations included |
| Database | PostgreSQL | ACID, full-text search, JSON columns |
| Auth | JWT (access) + httpOnly cookies (refresh) | Stateless, secure |
| Cache | Redis | Session store, notification queue |
| Storage | S3-compatible (Cloudflare R2) | Result PDFs, marksheets |
| Queue | BullMQ (Redis) | Email/SMS notification dispatch |
| Deploy | Docker Compose (dev) → Railway/Render (prod) | Simple, scalable |

---

## Phase 1: MVP (Weeks 1–4)

### Features
1. Result lookup (exam + year + roll/name)
2. Press releases & notification banners
3. Search + filters (board, year, status)
4. User accounts + JWT auth
5. Admin panel (publish results, manage exams, send notices)
6. Responsive UI

### Out of scope (Phase 2+)
- SMS alerts, PDF marksheets, analytics dashboard, public API

---

## Database Schema (PostgreSQL via Prisma)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  STUDENT
  ADMIN
  SUPER_ADMIN
}

enum ResultStatus {
  DECLARED
  PENDING
  WITHHELD
  CANCELLED
}

model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  name          String?
  role          Role           @default(STUDENT)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  results       SavedResult[]
  notifications Notification[]
  alerts        ExamAlert[]
}

model Board {
  id        String   @id @default(cuid())
  name      String   @unique   // e.g. "CBSE", "PSEB", "ICSE"
  slug      String   @unique
  state     String?
  logoUrl   String?
  exams     Exam[]
  createdAt DateTime @default(now())
}

model Exam {
  id          String   @id @default(cuid())
  name        String                          // e.g. "Class 10 Board"
  slug        String   @unique
  boardId     String
  board       Board    @relation(fields: [boardId], references: [id])
  year        Int
  month       String?                         // "March", "October"
  status      ResultStatus @default(PENDING)
  declaredAt  DateTime?
  description String?
  results     Result[]
  alerts      ExamAlert[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([boardId, year])
}

model Result {
  id           String       @id @default(cuid())
  examId       String
  exam         Exam         @relation(fields: [examId], references: [id])
  rollNumber   String
  studentName  String
  fatherName   String?
  dob          DateTime?
  school       String?
  marks        Json                           // { subject: { max, obtained } }
  totalMarks   Int?
  maxMarks     Int?
  percentage   Float?
  grade        String?
  status       ResultStatus @default(DECLARED)
  rank         Int?
  issuedAt     DateTime     @default(now())
  createdAt    DateTime     @default(now())

  savedBy      SavedResult[]

  @@unique([examId, rollNumber])
  @@index([examId, rollNumber])
  @@index([examId, studentName])
}

model SavedResult {
  id       String @id @default(cuid())
  userId   String
  resultId String
  user     User   @relation(fields: [userId], references: [id])
  result   Result @relation(fields: [resultId], references: [id])
  savedAt  DateTime @default(now())

  @@unique([userId, resultId])
}

model Notification {
  id        String   @id @default(cuid())
  title     String
  message   String
  link      String?
  type      String   @default("INFO")        // INFO | ALERT | SUCCESS
  global    Boolean  @default(false)         // broadcast to all users
  userId    String?
  user      User?    @relation(fields: [userId], references: [id])
  read      Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([userId, read])
}

model ExamAlert {
  id        String @id @default(cuid())
  userId    String
  examId    String
  user      User   @relation(fields: [userId], references: [id])
  exam      Exam   @relation(fields: [examId], references: [id])
  createdAt DateTime @default(now())

  @@unique([userId, examId])
}

model PressRelease {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  content     String
  source      String?
  publishedAt DateTime @default(now())
  featured    Boolean  @default(false)
  createdAt   DateTime @default(now())
}
```

---

## API Contracts

### Auth
```
POST   /api/auth/register         { email, password, name }
POST   /api/auth/login            { email, password }  → { accessToken, user }
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me               → User
```

### Results
```
GET    /api/results
       ?exam_id=&year=&board_id=&roll=&name=&page=&limit=
       → { results[], total, page }

GET    /api/results/:id           → Result (with exam + board)
POST   /api/results/save          { resultId }   [auth]
DELETE /api/results/save/:id      [auth]
GET    /api/results/saved         [auth] → SavedResult[]
```

### Exams
```
GET    /api/exams                 ?board=&year=&status=&q=
GET    /api/exams/:slug           → Exam + Board + result count
```

### Boards
```
GET    /api/boards                → Board[]
GET    /api/boards/:slug          → Board + exam list
```

### Notifications
```
GET    /api/notifications         [auth] → Notification[]
PATCH  /api/notifications/:id/read
DELETE /api/notifications/:id
```

### Press Releases
```
GET    /api/press-releases        ?page=&featured=
GET    /api/press-releases/:slug  → PressRelease
```

### Admin (role: ADMIN | SUPER_ADMIN)
```
POST   /api/admin/exams           { name, boardId, year, month, status }
PATCH  /api/admin/exams/:id
DELETE /api/admin/exams/:id

POST   /api/admin/results/bulk    multipart/form-data (CSV upload)
POST   /api/admin/results         { examId, rollNumber, studentName, ... }
PATCH  /api/admin/results/:id
DELETE /api/admin/results/:id

POST   /api/admin/notifications   { title, message, link, global, userId? }
POST   /api/admin/press-releases  { title, content, source, featured }
PATCH  /api/admin/press-releases/:id

GET    /api/admin/stats           → { totalExams, totalResults, totalUsers, pendingExams }
```

---

## Development Roadmap

### Phase 1 — MVP (Weeks 1–4)
- [ ] Project scaffold (monorepo: /frontend, /backend)
- [ ] Database schema + Prisma migrations
- [ ] Auth endpoints (register, login, refresh)
- [ ] Result CRUD + bulk CSV import
- [ ] Exam + Board management
- [ ] Notification system (global + per-user)
- [ ] Press releases
- [ ] Frontend: Result lookup page, Exam listing, Auth pages
- [ ] Admin panel: Basic dashboard
- [ ] Docker Compose for local dev
- [ ] Deploy to Railway (backend) + Vercel (frontend)

### Phase 2 — Enhanced Features (Weeks 5–8)
- [ ] Full-text search with PostgreSQL tsvector
- [ ] Email notifications (Resend.com) via BullMQ
- [ ] Result PDF export (Puppeteer)
- [ ] SMS alerts (Twilio/Fast2SMS)
- [ ] Result comparison tool
- [ ] Analytics dashboard (exam-wise pass %, toppers)

### Phase 3 — Scale (Weeks 9–12)
- [ ] Redis caching layer for result lookups
- [ ] CDN for static assets (Cloudflare)
- [ ] Public API with API keys + rate limiting
- [ ] Mobile app (React Native or PWA)
- [ ] Migration tooling for indiaresults.com data scraping

---

## Migration Path from indiaresults.com

1. **Scraper** (Puppeteer/Playwright): Extract public result data by exam + roll number range
2. **Normalizer**: Map scraped fields → Prisma Result schema
3. **Bulk import**: POST /api/admin/results/bulk (CSV)
4. **Verification**: Cross-check roll number counts vs original source
5. **Redirect mapping**: Maintain old URL patterns → new slug-based URLs

---

## Deployment

### Local Dev
```bash
# Root docker-compose.yml spins up:
# - postgres:16
# - redis:7
# - backend (Express, port 4000)
# - frontend (Next.js, port 3000)

docker compose up --build
```

### Production
```
Frontend → Vercel (Next.js native)
Backend  → Railway (Dockerfile, auto-deploy on push)
DB       → Railway PostgreSQL (managed)
Redis    → Railway Redis
Files    → Cloudflare R2
Emails   → Resend.com
Domain   → Cloudflare DNS + SSL
```

### Environment Variables
```env
# Backend
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
RESEND_API_KEY=...
R2_BUCKET=...
R2_ENDPOINT=...

# Frontend
NEXT_PUBLIC_API_URL=https://api.myresult.in
```
