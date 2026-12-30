import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { contactSchema, createRateLimiter, limits } from '@/lib/contact';
import { getMailConfig, sendMessage } from '@/lib/mailer';
import { submitContact } from '@/app/actions';

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }) }));

const valid = { name: 'Ada', email: 'ada@example.com', subject: '', message: 'Hello, this is a message.' };
const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const fetchMock = vi.fn();

beforeEach(() => {
  // Nothing in these tests can reach the network.
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetchMock.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

const configure = () => {
  vi.stubEnv('RESEND_API_KEY', 'test-key');
  vi.stubEnv('CONTACT_FROM_EMAIL', 'from@example.com');
  vi.stubEnv('CONTACT_TO_EMAIL', 'to@example.com');
};

describe('contactSchema', () => {
  it('accepts a normal message', () => expect(contactSchema.safeParse(valid).success).toBe(true));
  it.each([
    ['an empty name', { name: '  ' }],
    ['a name with a line break', { name: 'Ada\nBcc: x@example.com' }],
    ['a subject with a line break', { subject: 'Hi\r\nBcc: x@example.com' }],
    ['an email with a header', { email: 'ada@example.com\nBcc: x@example.com' }],
    ['a bad email', { email: 'ada@' }],
    ['a short message', { message: 'Hi' }],
    ['a long message', { message: 'x'.repeat(limits.message + 1) }],
  ])('rejects %s', (_, change) => expect(contactSchema.safeParse({ ...valid, ...change }).success).toBe(false));
});

describe('createRateLimiter', () => {
  it('blocks past the limit and recovers after the window', () => {
    let time = 0;
    const allow = createRateLimiter(2, 1000, () => time);
    expect([allow('a'), allow('a'), allow('a'), allow('b')]).toEqual([true, true, false, true]);
    time = 1000;
    expect(allow('a')).toBe(true);
  });
});

describe('sendMessage', () => {
  it('does not call the provider without configuration', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    expect(await sendMessage(valid)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('reports provider errors and network failures as not sent', async () => {
    configure();
    fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }));
    expect(await sendMessage(valid)).toBe(false);
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    expect(await sendMessage(valid)).toBe(false);
  });
});

describe('the email', () => {
  it('replies to the visitor, escapes markup and is safe to retry', async () => {
    configure();
    fetchMock.mockImplementation(async () => new Response('{}', { status: 200 }));
    const message = { ...valid, subject: 'An <idea>', message: '<script>alert(1)</script> & more' };
    await sendMessage(message);
    await sendMessage(message);
    const [first, second] = fetchMock.mock.calls.map(([, init]) => init as { body: string; headers: Record<string, string> });
    const body = JSON.parse(first!.body);
    expect(body).toMatchObject({ from: 'from@example.com', to: ['to@example.com'], reply_to: 'ada@example.com' });
    expect(body.subject).toBe('Portfolio: An <idea> (Ada)');
    expect(body.html).not.toContain('<script>');
    expect(body.html).toContain('&lt;script&gt;');
    expect(body.text).toContain('<script>alert(1)</script> & more');
    expect(first!.headers['Idempotency-Key']).toBe(second!.headers['Idempotency-Key']);
  });
  it('goes to the public address by default', async () => {
    configure();
    vi.stubEnv('CONTACT_TO_EMAIL', '');
    expect(getMailConfig()?.to).toBe('aarushsharma.work@gmail.com');
  });
});

describe('submitContact', () => {
  const submit = (values: Record<string, string>) => submitContact({ status: 'idle' }, form(values));

  it('returns field errors and keeps what was typed', async () => {
    configure();
    const state = await submit({ ...valid, email: 'nope' });
    expect(state).toMatchObject({ status: 'invalid', errors: { email: expect.any(String) }, values: { name: 'Ada' } });
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('drops honeypot submissions without claiming success', async () => {
    configure();
    expect((await submit({ ...valid, website: 'spam' })).status).toBe('error');
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('reports success only when the provider accepts, then rate limits', async () => {
    configure();
    fetchMock.mockImplementation(async () => new Response('{}', { status: 200 }));
    expect((await submit(valid)).status).toBe('sent');
    fetchMock.mockImplementation(async () => new Response('', { status: 422 }));
    expect((await submit(valid)).status).toBe('error');
    for (let i = 0; i < 3; i++) await submit(valid);
    const calls = fetchMock.mock.calls.length;
    expect((await submit(valid)).message).toMatch(/too many/i);
    expect(fetchMock.mock.calls.length).toBe(calls);
  });
});
