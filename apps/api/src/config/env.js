import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),

  // PostgreSQL Configuration
  DATABASE_URL: z.string().optional(),
  PGHOST: z.string().default(process.env.PGHOST || "/home/firagos/Desktop/Bus/Bus_Ticketing_System/.pgdata"),
  PGPORT: z.coerce.number().default(Number(process.env.PGPORT) || 54329),
  PGDATABASE: z.string().default(process.env.PGDATABASE || "bus_ticketing"),
  PGUSER: z.string().default(process.env.PGUSER || "postgres"),
  PGPASSWORD: z.string().default(process.env.PGPASSWORD || ""),

  // Redis Configuration
  REDIS_URL: z.string().optional(),
  REDIS_HOST: z.string().default("127.0.0.1"),
  REDIS_PORT: z.coerce.number().default(6379),

  // JWT Tokens
  JWT_ACCESS_SECRET: z.string().min(32).default("bus_ticketing_super_secret_access_jwt_key_1234567890"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("1d"),
  JWT_REFRESH_SECRET: z.string().min(32).default("bus_ticketing_super_secret_refresh_jwt_key_1234567890"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),

  BCRYPT_SALT_ROUNDS: z.coerce.number().default(10),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().default(500),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:\n", parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
