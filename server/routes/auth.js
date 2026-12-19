import { Router } from "express";
import { secret } from "../db/connection.js";
import { check } from "../lib/check.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
export const auth = Router();
const roles = { factory: 10, supplier: 5, hub: 3, admin: 1 };
const password = await bcrypt.hash(
  process.env.DEMO_PASSWORD || "Grid@2026",
  11,
);
auth.post(
  "/api/login",
  rateLimit({ windowMs: 60000, limit: 60 }),
  async (req, res) => {
    const { email, password: pass } = req.body || {};
    const [, role, num] =
      String(email).match(
        /^(factory|supplier|hub|admin)([1-9]|10)?@sparegrid\.in$/,
      ) || [];
    const id = Number(num || 1) - 1;
    check(
      role &&
        id < roles[role] &&
        typeof pass === "string" &&
        (await bcrypt.compare(pass, password)),
      "Incorrect email or password",
      401,
    );
    res.json({ token: jwt.sign({ role, id }, secret, { expiresIn: "8h" }) });
  },
);
export function authenticate(req, res, next) {
  let user;
  try {
    user = jwt.verify(req.headers.authorization?.slice(7), secret);
  } catch {
    return res.status(401).json({ error: "Please sign in" });
  }
  req.user = user;
  next();
}
