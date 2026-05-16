// backend/src/routes/auth.ts
import { Router } from "express";
import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/auth";

export const authRouter = Router();

const JWT_SECRET         = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_TTL  = "15m";
const REFRESH_TTL = "7d";

function signAccess(payload: object)  { return jwt.sign(payload, JWT_SECRET,         { expiresIn: ACCESS_TTL }); }
function signRefresh(payload: object) { return jwt.sign(payload, JWT_REFRESH_SECRET,  { expiresIn: REFRESH_TTL }); }

// ── POST /api/auth/register ───────────────────────────────────
const registerSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(8),
  name:     z.string().min(2).optional(),
});

authRouter.post("/register", validate("body", registerSchema), async (req, res) => {
  const { email, password, name } = req.validatedBody;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, name },
    select: { id: true, email: true, name: true, role: true },
  });

  const accessToken  = signAccess({ sub: user.id, role: user.role });
  const refreshToken = signRefresh({ sub: user.id });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(201).json({ accessToken, user });
});

// ── POST /api/auth/login ──────────────────────────────────────
authRouter.post("/login", validate("body", registerSchema.pick({ email: true, password: true })), async (req, res) => {
  const { email, password } = req.validatedBody;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });

  const safeUser = { id: user.id, email: user.email, name: user.name, role: user.role };
  const accessToken  = signAccess({ sub: user.id, role: user.role });
  const refreshToken = signRefresh({ sub: user.id });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.json({ accessToken, user: safeUser });
});

// ── POST /api/auth/refresh ────────────────────────────────────
authRouter.post("/refresh", async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: "No refresh token" });

  try {
    const payload = jwt.verify(token, JWT_REFRESH_SECRET) as any;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!user) return res.status(401).json({ error: "User not found" });

    const accessToken = signAccess({ sub: user.id, role: user.role });
    return res.json({ accessToken, user });
  } catch {
    return res.status(401).json({ error: "Invalid refresh token" });
  }
});

// ── POST /api/auth/logout ─────────────────────────────────────
authRouter.post("/logout", (_req, res) => {
  res.clearCookie("refreshToken");
  return res.json({ success: true });
});

// ── GET /api/auth/me ──────────────────────────────────────────
authRouter.get("/me", authenticate, async (req: any, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  return res.json(user);
});
