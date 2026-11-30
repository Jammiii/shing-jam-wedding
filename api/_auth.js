import { createHmac, timingSafeEqual } from "node:crypto";

const SESSION_SECONDS = 12 * 60 * 60;

function sessionKey() {
  const { ADMIN_SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_SESSION_SECRET || ADMIN_SESSION_SECRET.length < 32 || !ADMIN_USERNAME || !ADMIN_PASSWORD) return null;
  // Changing the admin password or signing secret invalidates earlier sessions.
  return createHmac("sha256", ADMIN_SESSION_SECRET).update(ADMIN_PASSWORD).digest();
}

export function createAdminToken(username) {
  const key = sessionKey();
  if (!key || username !== process.env.ADMIN_USERNAME) return null;
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString("base64url");
  const signature = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyAdmin(req) {
  const key = sessionKey();
  const auth = req.headers?.authorization;
  if (!key || typeof auth !== "string") return false;
  const match = /^Bearer ([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(auth);
  if (!match || auth.length > 4096) return false;
  const [, payload, signature] = match;
  const expected = createHmac("sha256", key).update(payload).digest("base64url");
  const actualBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  if (actualBytes.length !== expectedBytes.length || !timingSafeEqual(actualBytes, expectedBytes)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.sub === process.env.ADMIN_USERNAME && Number.isSafeInteger(data.exp) && data.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}
