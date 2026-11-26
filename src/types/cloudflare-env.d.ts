interface CloudflareEnv {
  DB: D1Database;
  PHOTOS: R2Bucket;
  /** Server secret for HMAC of OTP codes and session tokens. Never logged. */
  AUTH_SECRET: string;
  /** Resend API key. Secret. */
  RESEND_API_KEY: string;
  /** Sender address, e.g. onboarding@resend.dev while on the free plan. */
  AUTH_EMAIL_FROM: string;
  /** Temporary delivery address for OTP mails (Resend account owner). See contexto.md §7. */
  AUTH_EMAIL_TO: string;
  /** Local dev only ("1" in .dev.vars skips login under `next dev`). Must never be set in Cloudflare. */
  DEV_AUTH_BYPASS?: string;
}
