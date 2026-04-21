import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

/** Extends Express Request with userId from JWT payload */
export interface AuthRequest extends Request {
  userId?: string;
}

/** Middleware that verifies JWT token and attaches userId to the request */
export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
