import "dotenv/config";

function readPort(value, fallback) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535 ? parsed : fallback;
}

const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: readPort(process.env.PORT, 8787),
  host: "0.0.0.0",
  allowedOrigins,
  databaseUrl: process.env.DATABASE_URL ?? "",
  minecraftHost: process.env.MINECRAFT_HOST?.trim() ?? "",
  minecraftPort: readPort(process.env.MINECRAFT_PORT, 25565),
  statusTimeoutMs: readPort(process.env.STATUS_TIMEOUT_MS, 3500),
});
