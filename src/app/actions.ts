'use server';

import { headers } from 'next/headers';
import { contactSchema, createRateLimiter, type ContactField, type ContactState } from '@/lib/contact';
import { sendMessage } from '@/lib/mailer';

const allow = createRateLimiter(5, 10 * 60 * 1000);
// Protects the inbox and the provider quota when many addresses are used at once.
const allowOverall = createRateLimiter(40, 60 * 60 * 1000);
const FAILED = 'Your message was not sent. Please try again later, or use the email address on this page.';

const text = (data: FormData, key: string) => {
  const value = data.get(key);
  // Cap before validation so an oversized field is never echoed back in full.
  return typeof value === 'string' ? value.slice(0, 10_000) : '';
};

export async function submitContact(_previous: ContactState, data: FormData): Promise<ContactState> {
  const values = {
    name: text(data, 'name'),
    email: text(data, 'email'),
    subject: text(data, 'subject'),
    message: text(data, 'message'),
  };

  // Hidden from people, tempting to bots. The reply does not claim anything was sent.
  if (text(data, 'website')) return { status: 'error', message: FAILED, values };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const errors: Partial<Record<ContactField, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ContactField;
      errors[field] ??= issue.message;
    }
    return { status: 'invalid', message: 'Check the marked fields.', errors, values };
  }

  const requestHeaders = await headers();
  const client = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(client) || !allowOverall('all')) {
    return { status: 'error', message: 'Too many messages in a short time. Please try again later.', values };
  }

  return (await sendMessage(parsed.data)) ? { status: 'sent' } : { status: 'error', message: FAILED, values };
}
