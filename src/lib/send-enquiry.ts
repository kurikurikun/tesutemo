import { firstVisit } from "./visit";

export interface Enquiry {
  name: string;
  email: string;
  company?: string;
  website?: string;
  subject?: string;
  message: string;
  /** The hidden spam trap field. People never see it, bots fill it in. */
  ref: string;
}

/** Emails the enquiry to us and saves it to the jobs table in Notion. Returns false if it did not go through. */
export async function sendEnquiry(enquiry: Enquiry): Promise<boolean> {
  try {
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, source: window.location.pathname, ...firstVisit() }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
