import { Resend } from 'resend';
import { BOOKING_URL } from './booking';

const FROM = { ja: 'テステモ <noreply@tesutemo.co>', en: 'TesuTemo <noreply@tesutemo.co>' };
/** The address that gets the enquiries, so a reply to the thank-you email reaches us */
const REPLY_TO = 'chris@move-ment.co';

// Letters in any script. Built from a string because tsconfig has no target for regex literals with the u flag.
const PLAIN_NAME = new RegExp("^[\\p{L}\\p{M}\\s.'’・-]{1,40}$", 'u');

/** Only a plain name goes in the greeting, so nobody can use the form to send a stranger their own text or links. */
function greetingName(name: string): string {
  const plain = PLAIN_NAME.test(name) && !/\.\S/.test(name);
  return plain ? name.replace(/\s+/g, ' ').trim() : '';
}

export function thankYouEmail(name: string, locale: 'ja' | 'en'): { subject: string; text: string } {
  const greeting = greetingName(name);
  if (locale === 'en') {
    return {
      subject: 'Thank you for contacting TesuTemo',
      text: `Hello${greeting && ` ${greeting}`},

Thank you for contacting TesuTemo. We have received your message and will reply within 2 business days.

If you would like to talk sooner, you can book a 15-minute online call here:
${BOOKING_URL}

To add anything, just reply to this email.

TesuTemo (Move-ment Co., Ltd.)
https://www.tesutemo.co/en

This email was sent automatically.`,
    };
  }
  return {
    subject: 'お問い合わせありがとうございます｜テステモ',
    text: `${greeting && `${greeting} 様\n\n`}このたびはテステモにお問い合わせいただき、ありがとうございます。
内容を確認し、2営業日以内に担当者よりご連絡いたします。

先に話を聞いてみたい方は、15分のオンライン相談をこちらからご予約いただけます。
${BOOKING_URL}

追加のご連絡は、このメールにそのままご返信ください。

テステモ（株式会社move-ment）
https://www.tesutemo.co

※このメールは自動でお送りしています。`,
  };
}

/** Thanks the person who sent a form. Never throws: the enquiry has already reached us, so a failure here is only logged. */
export async function sendThankYouEmail(to: string, name: string, locale: 'ja' | 'en'): Promise<void> {
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: FROM[locale],
      to,
      replyTo: REPLY_TO,
      ...thankYouEmail(name, locale),
    });
    if (error) console.error('Thank-you email not sent:', error.name);
  } catch {
    console.error('Thank-you email not sent.');
  }
}
