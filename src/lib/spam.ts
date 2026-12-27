/** What to do with a contact form message.
 *  "bot": filled in the hidden field. Dropped, and the bot is told it worked.
 *  "empty": has no words in it. Refused, so the visitor sees an error.
 *  "sales": probably someone selling to us. Still sent, but labelled.
 *  "ok": sent as normal. */
export type SpamVerdict = "bot" | "empty" | "sales" | "ok";

// Latin letters (accents included), kana, kanji, hangul and other scripts
const HAS_LETTER = /[A-Za-z\u00C0-\u1FFF\u3040-\uFAFF\uFF21-\uFF9F]/;

// Phrases that only make sense from a seller, the same list as filminginjapan.com. Polite openings
// such as 突然のご連絡失礼いたします are left out on purpose, because real clients write them too.
const PITCH_PHRASES = [
  /営業代行|成果報酬|テレアポ|配信停止|無料.{0,6}診断/,
  /not looking to buy your services/i,
  /\b(guest post|backlinks?|link building|seo (services?|agency|audit))\b/i,
];

export function checkMessage({ name, message, trap }: { name: string; message: string; trap: string }): SpamVerdict {
  if (trap.trim()) return "bot";
  if (!HAS_LETTER.test(message)) return "empty";
  if (PITCH_PHRASES.some((phrase) => phrase.test(message) || phrase.test(name))) return "sales";
  return "ok";
}
