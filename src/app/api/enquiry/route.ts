// Saves a copy of a contact form enquiry to the one jobs table in Notion, through Lead Hub.
// The email still comes from Web3Forms, so if this fails the enquiry is not lost. Needs LEAD_HUB_KEY in Vercel.

const LEAD_HUB_URL = "https://lead-hub-nine.vercel.app/api/leads";
const FIELDS = ["name", "email", "company", "website", "subject", "message", "source"] as const;

const answer = (status: number, saved: boolean) => Response.json({ saved }, { status });

export async function POST(request: Request) {
  const key = process.env.LEAD_HUB_KEY;
  if (!key) {
    console.error("Enquiry not saved: LEAD_HUB_KEY is not set.");
    return answer(503, false);
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return answer(400, false);

  const lead: Record<string, string> = {};
  for (const field of FIELDS) {
    const value = (body as Record<string, unknown>)[field];
    if (typeof value === "string" && value.trim()) lead[field] = value.trim().slice(0, 5000);
  }
  // Lead Hub needs a message, but it is optional on some forms
  lead.message ??= "(No message)";

  try {
    const res = await fetch(LEAD_HUB_URL, {
      method: "POST",
      headers: { "x-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return answer(200, true);
    console.error("Enquiry not saved: Lead Hub answered", res.status);
  } catch {
    console.error("Enquiry not saved: could not reach Lead Hub.");
  }
  return answer(502, false);
}
