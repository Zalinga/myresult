# MyResult Platform — Setup & Run Instructions

## Prerequisites
- Node.js 20+
- Docker + Docker Compose
- Git

---

## 1. Clone & Structure

```
myresult/
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── results.ts
│   │   │   ├── exams.ts
│   │   │   ├── boards.ts
│   │   │   ├── notifications.ts
│   │   │   ├── pressReleases.ts
│   │   │   └── admin.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── validate.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── requestLogger.ts
│   │   └── lib/
│   │       ├── prisma.ts
│   │       └── seed.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile.dev
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── package.json
│   └── Dockerfile.dev
├── docker-compose.yml
└── README.md
```

---

## 2. Local Development

```bash
# Start all services
docker compose up --build

# First run: apply schema
docker compose exec backend npm run db:push

# Seed sample data
docker compose exec backend npm run db:seed

# Frontend: http://localhost:3000
# Backend API: http://localhost:4000
# Prisma Studio: docker compose exec backend npm run db:studio
```

---

## 3. Backend Setup (standalone)

```bash
cd backend
npm install
cp .env.example .env        # fill in DATABASE_URL, JWT_SECRET etc.
npm run db:migrate
npm run db:seed
npm run dev                  # starts on :4000
```

---

## 4. Frontend Setup (standalone)

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                         # starts on :3000
```

---

## 5. Admin Access

After seeding, an admin account is created:
- Email: `admin@myresult.in`
- Password: `Admin@12345`

Change this immediately in production!

---

## 6. Bulk Result Import (CSV)

```bash
# CSV format
examId,rollNumber,studentName,fatherName,school,marks,totalMarks,maxMarks,percentage,grade,status

# Example row
e1,2310045,Priya Sharma,Rajesh Sharma,DAV School,"{""Math"":{""max"":100,""obt"":99}}",500,500,94.6,A1,DECLARED

# Upload via curl
curl -X POST http://localhost:4000/api/admin/results/bulk \
  -H "Authorization: Bearer <token>" \
  -F "file=@results.csv"
```

---

## 7. Production Deployment

### Backend → Railway
```bash
# Install Railway CLI
npm i -g @railway/cli
railway login
railway init
railway up
# Set env vars in Railway dashboard
```

### Frontend → Vercel
```bash
npm i -g vercel
cd frontend
vercel
# Set NEXT_PUBLIC_API_URL to Railway backend URL
```

### Environment Variables (Production)
```env
# Backend (.env)
DATABASE_URL=postgresql://user:pass@host:5432/myresult
REDIS_URL=redis://host:6379
JWT_SECRET=<32-char-random-string>
JWT_REFRESH_SECRET=<32-char-random-string>
NODE_ENV=production
FRONTEND_URL=https://myresult.in
RESEND_API_KEY=re_...

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=https://api.myresult.in
```

---

## 8. Key API Examples

```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@myresult.in","password":"Admin@12345"}'

# Search results
curl "http://localhost:4000/api/results?exam_id=e1&roll=2310045"

# Create exam (admin)
curl -X POST http://localhost:4000/api/admin/exams \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Class 10 Board","slug":"cbse-class-10-2025","boardId":"cbse","year":2025,"status":"PENDING"}'

# Send global notification (admin)
curl -X POST http://localhost:4000/api/admin/notifications \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Results Declared!","message":"CBSE Class 10 2025 results are now live.","global":true,"type":"SUCCESS"}'
```

---

## 9. Phase 2 Checklist (post-MVP)

- [ ] `npm install resend bullmq` → email queue for result alerts
- [ ] `npm install puppeteer` → PDF marksheet generation
- [ ] Add `@@fulltext` index on `studentName` for pg full-text search
- [ ] Redis caching middleware for `/api/results` (TTL: 5 min)
- [ ] Rate limiting per IP for result lookups (10 req/min free tier)
- [ ] `/api/public/*` endpoints with API key auth for third-party integrations
