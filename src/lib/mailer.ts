import 'server-only';
import { createHash } from 'node:crypto';
import { site } from '@/content/site';
import type { ContactMessage } from './contact';
import { buildContactEmail } from './contact-email';

export function getMailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || site.email;
  return apiKey && from ? { apiKey, from, to } : null;
}

/** Resolves to true only when the provider has accepted the message. */
export async function sendMessage(message: ContactMessage): Promise<boolean> {
  const config = getMailConfig();
  if (!config) {
    console.error('Contact form is not configured: set RESEND_API_KEY and CONTACT_FROM_EMAIL');
    return false;
  }
  const body = JSON.stringify({
    from: config.from,
    to: [config.to],
    reply_to: message.email,
    ...buildContactEmail(message),
  });
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        // Retrying the same message, for example after a timeout, cannot deliver it twice.
        'Idempotency-Key': `contact/${createHash('sha256').update(body).digest('hex')}`,
      },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    // Log the status only: provider bodies can echo message content.
    if (!response.ok) console.error(`Contact provider responded with ${response.status}`);
    return response.ok;
  } catch {
    console.error('Contact provider could not be reached');
    return false;
  }
}
