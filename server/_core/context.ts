import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import jwt from "jsonwebtoken";
import { COOKIE_NAME } from "@shared/const";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export function createContext({ req, res }: CreateExpressContextOptions) {
  let user: User | null = null;

  try {
    const token = req.cookies?.[COOKIE_NAME];

    console.log("COOKIE:", token); // 👈 debug

    if (token) {
      const decoded = jwt.verify(token, process.env.COOKIE_SECRET!) as any;

      user = {
        id: 0, // adjust later when DB lookup is added
        openId: decoded.openId,
        name: decoded.name,
        email: decoded.email ?? null,
      } as any;
    }
  } catch (err) {
    console.error("JWT parse error:", err);
  }

  return {
    req,
    res,
    user,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;