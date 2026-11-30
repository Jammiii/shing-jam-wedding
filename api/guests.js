import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "./_auth";

const normalize = value => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
const keyOf = value => normalize(value).toLowerCase();
const validName = value => value.length >= 2 && value.length <= 120 && !/[\x00-\x1f\x7f]/.test(value);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const columns = "id,guest_name,is_active,created_at";

async function readAll(client, table, fields, order) {
  const rows = [];
  for (let offset = 0; ;) {
    const { data, error } = await client.from(table).select(fields).order(order).range(offset, offset + 499);
    if (error) throw error;
    rows.push(...data);
    if (!data.length) return rows;
    offset += data.length;
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const publicSearch = req.method === "GET" && req.query?.mode !== "admin";
  if (!["GET", "POST", "PATCH"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST, PATCH");
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }
  if (!publicSearch && !verifyAdmin(req)) {
    return res.status(401).json({ success: false, error: "Unauthorized. Please log in again." });
  }
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ success: false, error: "Guest list is not configured on the server." });
  }
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  try {
    // Public guests receive only a limited list of matching active names.
    if (publicSearch) {
      const name = normalize(req.query?.name);
      if (!validName(name) || name.includes("*")) return res.status(200).json({ success: true, results: [] });
      const pattern = keyOf(name).replace(/[\\%_]/g, "\\$&");
      const { data, error } = await client.from("guest_list")
        .select("guest_name").eq("is_active", true).ilike("guest_key", `%${pattern}%`)
        .order("guest_name").limit(10);
      if (error) throw error;
      return res.status(200).json({ success: true, results: data.map(row => row.guest_name) });
    }

    if (req.method === "GET") {
      const [guests, rsvps] = await Promise.all([
        readAll(client, "guest_list", columns, "guest_key"),
        readAll(client, "rsvps", "id,guest_name,attendance,submission_date", "id")
      ]);
      const responses = new Map();
      for (const row of rsvps) {
        const key = keyOf(row.guest_name);
        const previous = responses.get(key);
        if (!previous || String(row.submission_date || "") > String(previous.submission_date || "")) responses.set(key, row);
      }
      return res.status(200).json({ success: true, guests: guests.map(guest => ({
        ...guest, attendance: responses.get(keyOf(guest.guest_name))?.attendance || null
      })) });
    }

    const body = req.body || {};
    if (req.method === "POST") {
      const names = Array.isArray(body.names) ? body.names : [body.guest_name];
      if (!names.length || names.length > 500 || names.some(name => !validName(normalize(name)))) {
        return res.status(400).json({ success: false, error: "Provide 1–500 valid guest names (2–120 characters each)." });
      }
      const unique = [...new Map(names.slice().reverse().map(name => [keyOf(name), normalize(name)])).values()].reverse();
      const { data, error } = await client.from("guest_list").upsert(
        unique.map(guest_name => ({ guest_name })), { onConflict: "guest_key", ignoreDuplicates: true }
      ).select("id");
      if (error) throw error;
      return res.status(200).json({ success: true, added: data.length, skipped: names.length - data.length });
    }

    if (typeof body.id !== "string" || !uuid.test(body.id)) {
      return res.status(400).json({ success: false, error: "Invalid guest ID." });
    }
    const patch = {};
    if (Object.prototype.hasOwnProperty.call(body, "guest_name")) {
      const name = normalize(body.guest_name);
      if (!validName(name)) return res.status(400).json({ success: false, error: "Enter a valid guest name (2–120 characters)." });
      const { data: guest, error: lookupError } = await client.from("guest_list").select("guest_name").eq("id", body.id).maybeSingle();
      if (lookupError) throw lookupError;
      if (!guest) return res.status(404).json({ success: false, error: "Guest not found." });
      if (keyOf(name) !== keyOf(guest.guest_name)) {
        // Existing RSVPs are name-based. Do not rename a linked guest or claim another guest's response.
        const rsvps = await readAll(client, "rsvps", "id,guest_name", "id");
        if (rsvps.some(row => [keyOf(name), keyOf(guest.guest_name)].includes(keyOf(row.guest_name)))) {
          return res.status(409).json({ success: false, error: "Cannot rename a name linked to an existing RSVP. The RSVP record is unchanged." });
        }
      }
      patch.guest_name = name;
    }
    if (Object.prototype.hasOwnProperty.call(body, "is_active")) {
      if (typeof body.is_active !== "boolean") return res.status(400).json({ success: false, error: "Invalid invitation status." });
      patch.is_active = body.is_active;
    }
    if (!Object.keys(patch).length) return res.status(400).json({ success: false, error: "No changes supplied." });
    const { data, error } = await client.from("guest_list").update(patch).eq("id", body.id).select(columns).maybeSingle();
    if (error?.code === "23505") return res.status(409).json({ success: false, error: "That guest name already exists." });
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: "Guest not found." });
    return res.status(200).json({ success: true, guest: data });
  } catch (error) {
    console.error("Guest list API error:", error);
    return res.status(500).json({ success: false, error: "Unable to access the guest list. Please try again or check the database setup." });
  }
}
