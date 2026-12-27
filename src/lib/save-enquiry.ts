export interface Enquiry {
  name: string;
  email: string;
  company?: string;
  website?: string;
  subject?: string;
  message: string;
}

/** Copies an enquiry to the jobs table in Notion. Never throws, so it can't break the form. */
export async function saveEnquiry(enquiry: Enquiry): Promise<boolean> {
  try {
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, source: window.location.pathname }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
