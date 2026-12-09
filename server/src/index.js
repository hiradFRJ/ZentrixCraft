import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { z } from "zod";
import { config } from "./config.js";
import { initializeDatabase, pool } from "./db.js";

const app = Fastify({
  logger: {
    level: config.nodeEnv === "production" ? "info" : "debug",
    redact: { paths: ["req.headers.authorization", "req.headers.cookie"], censor: "[REDACTED]" },
  },
  bodyLimit: 16 * 1024,
  trustProxy: 1,
  requestTimeout: 10_000,
});

await app.register(helmet, {
  global: true,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'none'"],
    },
  },
  referrerPolicy: { policy: "no-referrer" },
});

await app.register(cors, {
  credentials: false,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Accept"],
  origin(origin, callback) {
    if (!origin || config.allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
});

await app.register(rateLimit, { global: true, max: 100, timeWindow: "1 minute" });

const feedbackSchema = z.object({ message: z.string().trim().min(10).max(1000) }).strict();
let cachedStatus = null;
let cachedAt = 0;
const STATUS_CACHE_MS = 20_000;

async function getMinecraftStatus() {
  if (!config.minecraftHost) {
    return {
      configured: false,
      online: false,
      players: { online: 0, max: 0 },
      version: null,
      latency: null,
      sampledAt: new Date().toISOString(),
    };
  }

  if (cachedStatus && Date.now() - cachedAt < STATUS_CACHE_MS) return cachedStatus;

  try {
    const address = config.minecraftPort === 25565
      ? config.minecraftHost
      : `${config.minecraftHost}:${config.minecraftPort}`;
    const endpoint = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(address)}?query=false&timeout=3.0`;
    const response = await fetch(endpoint, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(config.statusTimeoutMs + 1000) });
    if (!response.ok) throw new Error("Status provider returned an error.");

    const result = await response.json();
    cachedStatus = {
      configured: true,
      online: result.online === true,
      players: {
        online: Number.isFinite(result.players?.online) ? result.players.online : 0,
        max: Number.isFinite(result.players?.max) ? result.players.max : 0,
      },
      version: typeof result.version?.name === "string" ? result.version.name : null,
      latency: Number.isFinite(result.roundTripLatency) ? Math.round(result.roundTripLatency) : null,
      sampledAt: new Date().toISOString(),
    };
  } catch {
    cachedStatus = {
      configured: true,
      online: false,
      players: { online: 0, max: 0 },
      version: null,
      latency: null,
      sampledAt: new Date().toISOString(),
    };
  }

  cachedAt = Date.now();
  return cachedStatus;
}

app.get("/api/health", async (_request, reply) => {
  let database = "not_configured";
  if (pool) {
    try {
      await pool.query("SELECT 1");
      database = "ok";
    } catch {
      database = "unavailable";
    }
  }

  return reply.code(database === "unavailable" ? 503 : 200).send({
    status: database === "ok" || database === "not_configured" ? "ok" : "degraded",
    service: "zentrixcraft-api",
    database,
    time: new Date().toISOString(),
  });
});

app.get("/api/status", async (_request, reply) => {
  const result = await getMinecraftStatus();
  reply.header("Cache-Control", "public, max-age=15, stale-while-revalidate=30");
  return reply.send(result);
});

app.post("/api/feedback", {
  config: { rateLimit: { max: 4, timeWindow: "15 minutes" } },
}, async (request, reply) => {
  const parsed = feedbackSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: "Please provide a suggestion between 10 and 1000 characters." });
  }
  if (!pool) return reply.code(503).send({ error: "Feedback storage is not configured yet." });

  await pool.query("INSERT INTO community_feedback (message) VALUES ($1)", [parsed.data.message]);
  return reply.code(201).send({ received: true });
});

app.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: "Route not found." }));

app.setErrorHandler((error, request, reply) => {
  request.log.error({ err: error }, "Request failed");
  const statusCode = Number.isInteger(error.statusCode) && error.statusCode >= 400 ? error.statusCode : 500;
  return reply.code(statusCode).send({
    error: statusCode >= 500 ? "Internal server error." : "Request could not be processed.",
  });
});

app.addHook("onClose", async () => { if (pool) await pool.end(); });

try {
  try {
    await initializeDatabase();
  } catch (error) {
    app.log.error({ err: error }, "Database initialization failed; API will start in degraded mode");
  }
  await app.listen({ port: config.port, host: config.host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
