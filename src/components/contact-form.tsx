'use client';

import { useActionState, useEffect, useRef, useState, useTransition, type SubmitEvent } from 'react';
import { submitContact } from '@/app/actions';
import type { ContactField, ContactState } from '@/lib/contact';

const fields: readonly { name: ContactField; label: string; optional?: true; type?: string; autoComplete?: string }[] = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
  { name: 'subject', label: 'Subject', optional: true, type: 'text', autoComplete: 'off' },
  { name: 'message', label: 'Message' },
];

const initial: ContactState = { status: 'idle' };
const offline: ContactState = {
  status: 'error',
  message: 'Your message was not sent, because the connection failed. Please try again.',
};

function Sent({ onReset }: { onReset: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div className="sent col-start-1 row-start-1 flex flex-col items-start justify-center gap-4">
      <svg className="sent-tick text-accent" width="72" height="72" viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="7" aria-hidden="true">
        <path d="M10 38 28 56 62 16" pathLength="1" />
      </svg>
      <h3 ref={heading} tabIndex={-1} className="display text-[clamp(2.25rem,4.4vw,4rem)]">Message sent</h3>
      <p className="max-w-[40ch] text-lg">Thank you. I will reply to the email address you gave.</p>
      <button type="button" onClick={onReset} className="button">Send another message</button>
    </div>
  );
}

export function ContactForm() {
  // Without scripts the browser posts the form and the server renders this state.
  const [posted, postAction] = useActionState(submitContact, initial);
  // With scripts the same action runs in place, which also lets a dropped connection be handled.
  const [live, setLive] = useState<ContactState | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const state = live ?? posted;
  const sent = state.status === 'sent';

  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const next = await submitContact(state, data).catch(() => offline);
      if (next.status === 'sent') form.current?.reset();
      setLive(next);
    });
  };

  return (
    // The confirmation takes the form's own space, so nothing below it moves.
    <div className="grid">
      {sent && <Sent onReset={() => setLive(initial)} />}
      <form
        ref={form}
        action={postAction}
        onSubmit={onSubmit}
        noValidate
        aria-busy={pending}
        className={`col-start-1 row-start-1 grid min-w-0 gap-5 ${sent ? 'invisible' : ''}`}
      >
        {fields.map(({ name, label, optional, type, autoComplete }) => {
          const error = state.errors?.[name];
          const shared = {
            id: `contact-${name}`,
            name,
            required: !optional,
            defaultValue: state.values?.[name],
            'aria-invalid': error ? true : undefined,
            'aria-describedby': error ? `contact-${name}-error` : undefined,
            className: 'field',
          };
          return (
            <div key={name} className="grid gap-1.5">
              <label htmlFor={shared.id} className="font-semibold">
                {label}
                {optional && <span className="font-normal text-muted"> (optional)</span>}
              </label>
              {type ? <input {...shared} type={type} autoComplete={autoComplete} /> : <textarea {...shared} rows={6} />}
              {error && <p id={`contact-${name}-error`}>{error}</p>}
            </div>
          );
        })}
        <div className="absolute -left-[999rem]" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            aria-disabled={pending}
            data-pending={pending}
            className="submit button button-primary inline-grid"
          >
            <span aria-hidden={pending}>Send message</span>
            <span aria-hidden={!pending}>
              <svg className={pending ? 'spinner' : ''} width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M9 1.500a7.500 7.500 0 1 1-7.500 7.500" />
              </svg>
              Sending
            </span>
          </button>
          <p role="status" className="min-w-0 flex-1 basis-56">
            {pending ? '' : state.message}
          </p>
        </div>
      </form>
    </div>
  );
}
