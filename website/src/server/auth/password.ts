import { hash, verify } from "@node-rs/argon2";

/**
 * Password hashing — Argon2id (ADR-3). Per-user salt is built into the
 * encoded hash; verification is timing-safe by design.
 */
const ARGON2_OPTS = {
  memoryCost: 19456, // 19 MiB — OWASP baseline for Argon2id
  timeCost: 2,
  parallelism: 1,
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTS);
}

export async function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** Zod-level password policy (mirrored in UI copy). */
export const PASSWORD_POLICY =
  "کم از کم ۱۰ حروف، ایک بڑا حرف، ایک چھوٹا حرف اور ایک عدد";
