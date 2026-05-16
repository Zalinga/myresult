// backend/src/routes/results.ts
import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, optionalAuth } from "../middleware/auth";
import { z } from "zod";
import { validate } from "../middleware/validate";

export const resultsRouter = Router();

// ── GET /api/results ──────────────────────────────────────────
// Result lookup: exam_id + (roll_number OR name)
const lookupSchema = z.object({
  exam_id:     z.string().optional(),
  board_id:    z.string().optional(),
  year:        z.coerce.number().int().optional(),
  roll:        z.string().optional(),
  name:        z.string().min(2).optional(),
  status:      z.enum(["DECLARED", "PENDING", "WITHHELD", "CANCELLED"]).optional(),
  page:        z.coerce.number().int().min(1).default(1),
  limit:       z.coerce.number().int().min(1).max(50).default(10),
});

resultsRouter.get(
  "/",
  optionalAuth,
  validate("query", lookupSchema),
  async (req: Request, res: Response) => {
    const { exam_id, board_id, year, roll, name, status, page, limit } =
      req.validatedQuery;

    // At least one search parameter required
    if (!exam_id && !board_id && !roll && !name) {
      return res.status(400).json({
        error: "Provide at least one of: exam_id, board_id, roll, name",
      });
    }

    const where: any = {};

    if (exam_id) where.examId = exam_id;
    if (status)  where.status = status;

    if (roll) {
      where.rollNumber = { contains: roll, mode: "insensitive" };
    }
    if (name) {
      where.studentName = { contains: name, mode: "insensitive" };
    }

    // Filter via exam relation
    if (board_id || year) {
      where.exam = {};
      if (board_id) where.exam.boardId = board_id;
      if (year)     where.exam.year = year;
    }

    const [results, total] = await Promise.all([
      prisma.result.findMany({
        where,
        include: {
          exam: {
            include: { board: { select: { name: true, slug: true } } },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { issuedAt: "desc" },
      }),
      prisma.result.count({ where }),
    ]);

    return res.json({
      results,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  }
);

// ── GET /api/results/:id ──────────────────────────────────────
resultsRouter.get("/:id", async (req, res) => {
  const result = await prisma.result.findUnique({
    where: { id: req.params.id },
    include: {
      exam: { include: { board: true } },
    },
  });

  if (!result) return res.status(404).json({ error: "Result not found" });
  return res.json(result);
});

// ── POST /api/results/save ────────────────────────────────────
resultsRouter.post("/save", authenticate, async (req: any, res) => {
  const { resultId } = req.body;
  const userId = req.user.id;

  const saved = await prisma.savedResult.upsert({
    where: { userId_resultId: { userId, resultId } },
    update: {},
    create: { userId, resultId },
  });

  return res.json(saved);
});

// ── GET /api/results/saved ────────────────────────────────────
resultsRouter.get("/saved/list", authenticate, async (req: any, res) => {
  const saved = await prisma.savedResult.findMany({
    where: { userId: req.user.id },
    include: {
      result: {
        include: { exam: { include: { board: true } } },
      },
    },
    orderBy: { savedAt: "desc" },
  });

  return res.json(saved);
});
