// backend/src/routes/admin.ts
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole } from "../middleware/auth";
import multer from "multer";
import { parse as csvParse } from "csv-parse/sync";
import { z } from "zod";
import { validate } from "../middleware/validate";

export const adminRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// All admin routes require auth + ADMIN role
adminRouter.use(authenticate, requireRole(["ADMIN", "SUPER_ADMIN"]));

// ── GET /api/admin/stats ─────────────────────────────────────
adminRouter.get("/stats", async (_req, res) => {
  const [totalExams, totalResults, totalUsers, pendingExams, recentResults] =
    await Promise.all([
      prisma.exam.count(),
      prisma.result.count(),
      prisma.user.count(),
      prisma.exam.count({ where: { status: "PENDING" } }),
      prisma.result.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { exam: { include: { board: true } } },
      }),
    ]);

  return res.json({ totalExams, totalResults, totalUsers, pendingExams, recentResults });
});

// ── POST /api/admin/exams ─────────────────────────────────────
const createExamSchema = z.object({
  name:    z.string().min(3),
  slug:    z.string().min(3).regex(/^[a-z0-9-]+$/),
  boardId: z.string(),
  year:    z.number().int().min(2000).max(2100),
  month:   z.string().optional(),
  status:  z.enum(["DECLARED", "PENDING", "WITHHELD", "CANCELLED"]).default("PENDING"),
  description: z.string().optional(),
});

adminRouter.post("/exams", validate("body", createExamSchema), async (req, res) => {
  const exam = await prisma.exam.create({ data: req.validatedBody });
  return res.status(201).json(exam);
});

adminRouter.patch("/exams/:id", async (req, res) => {
  const exam = await prisma.exam.update({
    where: { id: req.params.id },
    data: req.body,
  });
  return res.json(exam);
});

adminRouter.delete("/exams/:id", async (req, res) => {
  await prisma.exam.delete({ where: { id: req.params.id } });
  return res.json({ success: true });
});

// ── POST /api/admin/results (single) ─────────────────────────
adminRouter.post("/results", async (req, res) => {
  const result = await prisma.result.create({ data: req.body });
  return res.status(201).json(result);
});

// ── POST /api/admin/results/bulk (CSV upload) ─────────────────
// CSV columns: examId, rollNumber, studentName, fatherName, school, 
//              marks (JSON), totalMarks, maxMarks, percentage, grade, status, rank
adminRouter.post(
  "/results/bulk",
  upload.single("file"),
  async (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No CSV file uploaded" });

    let records: any[];
    try {
      records = csvParse(req.file.buffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch {
      return res.status(400).json({ error: "Invalid CSV format" });
    }

    const errors: { row: number; error: string }[] = [];
    const toInsert: any[] = [];

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      try {
        toInsert.push({
          examId:      row.examId,
          rollNumber:  row.rollNumber,
          studentName: row.studentName,
          fatherName:  row.fatherName || null,
          school:      row.school || null,
          marks:       row.marks ? JSON.parse(row.marks) : {},
          totalMarks:  row.totalMarks ? Number(row.totalMarks) : null,
          maxMarks:    row.maxMarks ? Number(row.maxMarks) : null,
          percentage:  row.percentage ? Number(row.percentage) : null,
          grade:       row.grade || null,
          rank:        row.rank ? Number(row.rank) : null,
          status:      row.status || "DECLARED",
        });
      } catch (e: any) {
        errors.push({ row: i + 2, error: e.message });
      }
    }

    // Upsert in batches of 500
    let inserted = 0;
    const BATCH = 500;
    for (let i = 0; i < toInsert.length; i += BATCH) {
      const batch = toInsert.slice(i, i + BATCH);
      const result = await prisma.$transaction(
        batch.map((r) =>
          prisma.result.upsert({
            where: { examId_rollNumber: { examId: r.examId, rollNumber: r.rollNumber } },
            update: r,
            create: r,
          })
        )
      );
      inserted += result.length;
    }

    return res.json({
      success: true,
      inserted,
      skippedRows: errors.length,
      errors: errors.slice(0, 10), // Return first 10 errors
    });
  }
);

// ── POST /api/admin/notifications ────────────────────────────
adminRouter.post("/notifications", async (req, res) => {
  const { title, message, link, global: isGlobal, userId, type } = req.body;

  if (isGlobal) {
    // Create one notification per user (fan-out)
    const users = await prisma.user.findMany({ select: { id: true } });
    await prisma.notification.createMany({
      data: users.map((u) => ({ title, message, link, type, global: true, userId: u.id })),
    });
    return res.json({ success: true, sent: users.length });
  }

  const notif = await prisma.notification.create({
    data: { title, message, link, type, userId },
  });
  return res.status(201).json(notif);
});

// ── POST /api/admin/press-releases ───────────────────────────
adminRouter.post("/press-releases", async (req, res) => {
  const pr = await prisma.pressRelease.create({ data: req.body });
  return res.status(201).json(pr);
});

adminRouter.patch("/press-releases/:id", async (req, res) => {
  const pr = await prisma.pressRelease.update({
    where: { id: req.params.id },
    data: req.body,
  });
  return res.json(pr);
});
