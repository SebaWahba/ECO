import type { Express, Request, Response } from "express";
import axios from "axios";
import * as db from "../db";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./cookies";
import jwt from "jsonwebtoken";

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = req.query.code as string;

    if (!code) {
      return res.status(400).json({ error: "Missing code" });
    }

    try {
      // 🔁 Exchange code for token
      const tokenRes = await axios.post(
        "https://oauth2.googleapis.com/token",
        {
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: process.env.GOOGLE_REDIRECT_URI,
          grant_type: "authorization_code",
        }
      );

      const { access_token } = tokenRes.data;

      // 👤 Get user info
      const userRes = await axios.get(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );

      const user = userRes.data;

      // 💾 Save user
      await db.upsertUser({
        openId: user.id,
        name: user.name,
        email: user.email,
        loginMethod: "google",
        lastSignedIn: new Date(),
      });

      // 🔐 Create session
      const sessionToken = jwt.sign(
        {
          openId: user.id,
          name: user.name,
        },
        process.env.COOKIE_SECRET!,
        { expiresIn: "365d" }
      );

      const cookieOptions = getSessionCookieOptions(req);

      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.redirect("/dashboard");
    } catch (error: any) {
      console.error("OAuth error:", error.response?.data || error.message);
      res.status(500).json({ error: "OAuth failed" });
    }
  });
}