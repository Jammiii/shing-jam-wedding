import { verifyAdmin } from "./_auth";
import { deadlineClient, readDeadline, deadlineStatus, parseManilaDeadline, DEADLINE_MODES, DEADLINE_FIELDS } from "./_deadline";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "PATCH"].includes(req.method)) {
    res.setHeader("Allow", "GET, PATCH");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (req.method === "PATCH" && !verifyAdmin(req)) {
    return res.status(401).json({ error: "Unauthorized. Please log in again." });
  }
  try {
    if (req.method === "GET") return res.status(200).json(await readDeadline());
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ error: "Invalid deadline settings." });
    }
    const changes = {};
    if (Object.prototype.hasOwnProperty.call(body, "deadline")) {
      const deadline = parseManilaDeadline(body.deadline);
      if (!deadline) return res.status(400).json({ error: "Enter a valid Philippine date and time (2000–2099)." });
      changes.deadline = deadline;
    }
    if (Object.prototype.hasOwnProperty.call(body, "mode")) {
      if (!DEADLINE_MODES.includes(body.mode)) return res.status(400).json({ error: "Invalid RSVP mode." });
      changes.mode = body.mode;
    }
    if (!Object.keys(changes).length) return res.status(400).json({ error: "No changes supplied." });
    const { data, error } = await deadlineClient().from("rsvp_settings")
      .update(changes).eq("id", 1).select(DEADLINE_FIELDS).single();
    if (error) throw error;
    return res.status(200).json(deadlineStatus(data));
  } catch (error) {
    console.error("RSVP deadline settings error:", error);
    return res.status(503).json({ error: "RSVP deadline settings are temporarily unavailable." });
  }
}
