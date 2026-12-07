import { createClient } from "@supabase/supabase-js";

export const DEADLINE_FIELDS = "deadline,mode";
export const DEADLINE_MODES = ["automatic", "open", "closed"];

export function deadlineClient() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("RSVP deadline is not configured");
  }
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export function deadlineStatus(row, now = Date.now()) {
  const timestamp = Date.parse(row?.deadline);
  if (!Number.isFinite(timestamp) || !DEADLINE_MODES.includes(row?.mode)) {
    throw new Error("RSVP deadline settings are invalid");
  }
  // Include the entire specified final second (23:59:59.000–.999).
  const closesAt = timestamp + 1000;
  const passed = row.mode === "closed" || (row.mode === "automatic" && now >= closesAt);
  return {
    deadline: new Date(timestamp).toISOString(), mode: row.mode, passed,
    closesAt: new Date(closesAt).toISOString(), serverNow: new Date(now).toISOString(),
    timezone: "Asia/Manila"
  };
}

export async function readDeadline(client = deadlineClient()) {
  const { data, error } = await client.from("rsvp_settings")
    .select(DEADLINE_FIELDS).eq("id", 1).single();
  if (error) throw error;
  return deadlineStatus(data);
}

// Accept only an explicit Manila wall-clock timestamp; reject invalid dates and rollover.
export function parseManilaDeadline(value) {
  if (typeof value !== "string" || !/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value)) return null;
  const normalized = value.length === 16 ? `${value}:00` : value;
  const ms = Date.parse(`${normalized}+08:00`);
  if (!Number.isFinite(ms)) return null;
  const roundTrip = new Date(ms + 8 * 3600000).toISOString().slice(0, 19);
  return roundTrip === normalized ? new Date(ms).toISOString() : null;
}
