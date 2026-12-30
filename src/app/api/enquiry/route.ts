// Sends a contact form enquiry to Lead Hub (repo kurikurikun/lead-hub), which emails it to us and saves it to the
// one jobs table in Notion. Then the visitor gets a thank-you email. Needs LEAD_HUB_KEY and RESEND_API_KEY in Vercel.

import { checkMessage } from "@/lib/spam";
import { sendThankYouEmail } from "@/lib/thank-you-email";

const LEAD_HUB_URL = "https://lead-hub-nine.vercel.app/api/leads";
const FIELDS = ["name", "email", "company", "website", "subject", "message", "source", "firstPage", "referrer", "campaign"] as const;

const answer = (status: number, sent: boolean) => Response.json({ sent }, { status });

export async function POST(request: Request) {
  const key = process.env.LEAD_HUB_KEY;
  if (!key) {
    console.error("Enquiry not sent: LEAD_HUB_KEY is not set.");
    return answer(503, false);
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return answer(400, false);
  const read = (field: string) => {
    const value = (body as Record<string, unknown>)[field];
    return typeof value === "string" ? value.trim().slice(0, 5000) : "";
  };

  const verdict = checkMessage({ name: read("name"), message: read("message"), trap: read("ref") });
  if (verdict === "bot") return answer(200, true);
  if (verdict === "empty") return answer(400, false);

  const lead: Record<string, string> = {};
  for (const field of FIELDS) {
    if (read(field)) lead[field] = read(field);
  }
  if (verdict === "sales") lead.source = `${lead.source ?? ""} (possible sales)`.trim();

  try {
    const res = await fetch(LEAD_HUB_URL, {
      method: "POST",
      headers: { "x-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (res.ok) {
      const { duplicate } = await res.json().catch(() => ({}));
      if (verdict === "ok" && !duplicate) {
        await sendThankYouEmail(read("email"), read("name"), /^\/en(\/|$)/.test(read("source")) ? "en" : "ja");
      }
      return answer(200, true);
    }
    console.error("Enquiry not sent: Lead Hub answered", res.status);
  } catch {
    console.error("Enquiry not sent: could not reach Lead Hub.");
  }
  return answer(502, false);
}
