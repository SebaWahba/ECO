export const ENV = {
  isProduction: process.env.NODE_ENV === "production",

  // JWT / Auth
  cookieSecret: process.env.COOKIE_SECRET || "dev_secret_change_me",

  // Google OAuth
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleRedirectUri:
    process.env.GOOGLE_REDIRECT_URI ||
    "http://localhost:3001/api/oauth/callback",
};