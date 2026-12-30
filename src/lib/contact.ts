import { z } from 'zod';

export const limits = { name: 80, email: 160, subject: 120, message: 3000 } as const;

// These three end up in email headers, so line breaks and other control characters are refused.
const singleLine = (value: string) => !/\p{Cc}/u.test(value);

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter your full name.')
    .max(limits.name, `Keep your name under ${limits.name} characters.`)
    .refine(singleLine, 'Enter your name on one line.'),
  email: z
    .string()
    .trim()
    .max(limits.email, `Keep your email under ${limits.email} characters.`)
    .pipe(z.email('Enter an email address, such as name@example.com.')),
  subject: z
    .string()
    .trim()
    .max(limits.subject, `Keep the subject under ${limits.subject} characters.`)
    .refine(singleLine, 'Enter the subject on one line.'),
  message: z
    .string()
    .trim()
    .min(10, 'Write a message of at least 10 characters.')
    .max(limits.message, `Keep your message under ${limits.message} characters.`),
});

export type ContactMessage = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactMessage;

export type ContactState = {
  status: 'idle' | 'invalid' | 'error' | 'sent';
  message?: string;
  errors?: Partial<Record<ContactField, string>>;
  values?: Record<ContactField, string>;
};

/**
 * A fixed-window limiter held in memory. It is per server instance, so it slows
 * casual abuse only; the README covers the platform rule for production.
 */
export function createRateLimiter(max: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (key: string): boolean => {
    const time = now();
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.resetAt <= time) hits.delete(k);
    }
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= time) {
      hits.set(key, { count: 1, resetAt: time + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= max;
  };
}
