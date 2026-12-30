// Remembers how a visitor first reached the site, so an enquiry can say which page they saw first and where they came from.
// Kept in sessionStorage, so it is gone when the tab is closed, and it is only sent if the visitor sends a form.

export interface Visit {
  /** The first page they opened, e.g. "/contact" */
  firstPage?: string;
  /** The website that sent them, e.g. "google.com". "direct" when the browser gave none. Left out when we can't know. */
  referrer?: string;
  /** Ad click and utm tags on the first page, e.g. "Google Ads / newsletter / email" */
  campaign?: string;
}

const KEY = "first_visit";
const MAX = 200;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const CLICK_IDS: [string, string][] = [
  ["gclid", "Google Ads"],
  ["gbraid", "Google Ads"],
  ["wbraid", "Google Ads"],
  ["msclkid", "Microsoft Ads"],
  ["fbclid", "Facebook or Instagram link"],
];

// Used when the browser blocks sessionStorage. Lasts until the page is reloaded.
let remembered: Visit | null = null;

const withoutWww = (host: string) => host.replace(/^www\./, "");

function readStored(): Visit | null {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) || "null");
    return stored && typeof stored === "object" ? stored : null;
  } catch {
    return null;
  }
}

function lookAtThisPage(): Visit {
  const visit: Visit = { firstPage: window.location.pathname.slice(0, MAX) };

  if (!document.referrer) {
    visit.referrer = "direct";
  } else {
    const from = new URL(document.referrer);
    if (withoutWww(from.hostname) === withoutWww(window.location.hostname)) {
      // They were already on our site (a new tab, for example), so that page is the earliest one we know
      visit.firstPage = from.pathname.slice(0, MAX);
    } else {
      // Without the query string, which can hold personal details
      visit.referrer = (withoutWww(from.hostname) + from.pathname.replace(/\/$/, "")).slice(0, MAX);
    }
  }

  const params = new URLSearchParams(window.location.search);
  const clicks = CLICK_IDS.filter(([key]) => params.get(key)).map(([, label]) => label);
  const tags = UTM_KEYS.map((key) => params.get(key)?.trim() ?? "").filter(Boolean);
  const campaign = Array.from(new Set([...clicks, ...tags])).join(" / ");
  if (campaign) visit.campaign = campaign.slice(0, MAX);

  return visit;
}

/** The visitor's first page and source. The first call in a tab records them, later calls return the same answer. Never throws. */
export function firstVisit(): Visit {
  try {
    remembered = remembered ?? readStored() ?? lookAtThisPage();
  } catch {
    return {};
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(remembered));
  } catch {
    // Storage is blocked. `remembered` still works until the next reload
  }
  return remembered;
}
