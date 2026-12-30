import type { ContactMessage } from './contact';

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => escapes[character] as string);

/** Inline styles and a table, because that is what mail clients render reliably. */
export function buildContactEmail({ name, email, subject, message }: ContactMessage) {
  const title = subject || 'New message';
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 20px 4px 0;color:#4b5668;vertical-align:top">${label}</td><td style="padding:4px 0">${value}</td></tr>`;
  const safeEmail = escapeHtml(email);

  return {
    subject: `Portfolio: ${title} (${name})`,
    text: [`Name: ${name}`, `Email: ${email}`, `Subject: ${subject || 'None'}`, '', message, '', `Reply to this email to answer ${name}.`].join('\n'),
    html: `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#f4f7fb;color:#0a0d13;font:16px/1.6 Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-top:4px solid #007bff"><tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${escapeHtml(title)}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px">${row('Name', escapeHtml(name))}${row('Email', `<a href="mailto:${safeEmail}" style="color:#0053c2">${safeEmail}</a>`)}</table>
<div style="margin:20px 0;padding-top:20px;border-top:1px solid #cdd6e3;white-space:pre-wrap">${escapeHtml(message)}</div>
<p style="margin:0;color:#4b5668;font-size:14px">Reply to this email to answer ${escapeHtml(name)}.</p>
</td></tr></table></body></html>`,
  };
}
