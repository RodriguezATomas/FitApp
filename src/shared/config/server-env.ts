import "server-only";
import { z } from "zod";
import { MISSING_ENV_MESSAGE } from "./constants";

const serverEnvSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedServerEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cachedServerEnv) return cachedServerEnv;
  const result = serverEnvSchema.safeParse(process.env);
  if (!result.success) {
    const invalidKeys = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`${MISSING_ENV_MESSAGE} (${invalidKeys})`);
  }
  cachedServerEnv = result.data;
  return cachedServerEnv;
}

export function requireServerSecret<Key extends keyof ServerEnv>(
  key: Key,
): NonNullable<ServerEnv[Key]> {
  const value = getServerEnv()[key];
  if (!value) throw new Error(`${MISSING_ENV_MESSAGE} (${String(key)})`);
  return value as NonNullable<ServerEnv[Key]>;
}

export function hasServerSecret(key: keyof ServerEnv): boolean {
  return Boolean(getServerEnv()[key]);
}
