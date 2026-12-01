// The request form: the engine's headless form controller (…/form) through its
// React bindings (…/react), laid out as four short cards that fold away once
// answered. An answered card becomes a one-line summary with "Change", so the
// last screen IS the review: everything the visitor said, in four lines, above
// the send button. The controller owns every rule — validation, the request
// key, retries, a changed form, a paused business, the receipt; this file only
// arranges the fields and the copy.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { fieldDomId } from '@profitstudio/service-business-engine/form';
import type { InquiryFormController, InquiryFormState } from '@profitstudio/service-business-engine/form';
import { bindField, InquiryAnnouncer, Turnstile, useInquiryForm, useTurnstile } from '@profitstudio/service-business-engine/react';
import type { ContactMethod, FormQuestion, ServiceEngine } from '@profitstudio/service-business-engine';
import { useSite } from '../site/context';
import { doorOf } from '../site/model';
import { telHref } from '../components/Layout';

export const CARDS = ['The clean', 'The space', 'Where', 'Your details'] as const;
const LAST = CARDS.length; // the "ready to send" position
/** Names for the fields a changed form can name that are not questions (questions carry their own label). */
const FIELD_NAMES: Record<string, string> = {
  service: 'The kind of clean',
  'location.area': 'Area or neighbourhood',
  'location.postcode': 'Postcode',
  'location.address': 'Address',
  description: 'Anything else we should know?',
  budget: 'Budget',
  consent: 'Your consent',
  'contact.preferred': 'How should we reply?',
  'contact.email': 'Email',
  'contact.phone': 'Phone',
};
const METHOD_LABEL: Record<ContactMethod, string> = { email: 'Email', phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp' };
/**
 * The optional security check (Cloudflare Turnstile, README → "A security
 * check on the form"): what the form says when it is missing, refused or
 * unavailable. The same words are shown and announced.
 */
const CHECK_SAYS = {
  challengeRequired: 'Please complete the quick security check above, then send your request again.',
  challengeFailed: 'The security check didn’t pass, so nothing was sent. Please try the check once more, then send your request.',
  challengeUnavailable: 'The security check isn’t available right now, so nothing was sent. Please try again in a few minutes, or call or email us.',
} as const;
const DOOR_HEADINGS = { home: 'For your home', work: 'For your workplace', both: 'For homes and workplaces', other: 'Also' } as const;

type Bound = ReturnType<typeof bindField>;
type DoorKey = keyof typeof DOOR_HEADINGS;

/** The services the form offers, grouped by door, in the owner's order. */
function grouped<T extends { slug: string }>(services: T[]): Array<{ door: DoorKey; items: T[] }> {
  const order: DoorKey[] = ['home', 'work', 'both', 'other'];
  return order.map((door) => ({ door, items: services.filter((s) => doorOf(s.slug) === door) })).filter((g) => g.items.length);
}

/**
 * The form's first card, inert, in the same layout: shown while the form
 * loads (and in the built page) so nothing moves when the real form arrives.
 */
export function QuoteSkeleton({ className = '' }: { className?: string }) {
  const { data } = useSite();
  return (
    <div className={`fold-form fold-skeleton ${className}`.trim()} aria-hidden="true">
      <div className="fold fold--open">
        <p className="fold-head">
          <span className="fold-no">1</span> <span className="fold-title">{CARDS[0]}</span>
        </p>
        <div className="fold-body">
          {grouped(data.services).map((g) => (
            <div key={g.door} className="service-group">
              <p className="service-group-title">{DOOR_HEADINGS[g.door]}</p>
              <div className="service-options">
                {g.items.map((s) => (
                  <div key={s.slug} className="service-option">
                    <span className="service-option-dot" />
                    <span className="service-option-name">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="fold-actions">
            <span className="button button--primary button--large">Continue</span>
          </div>
        </div>
      </div>
      {CARDS.slice(1).map((label, i) => (
        <div key={label} className="fold fold--later">
          <p className="fold-head">
            <span className="fold-no">{i + 2}</span> <span className="fold-title">{label}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

function ErrorLine({ b }: { b: Bound }) {
  return b.error ? (
    <p className="field-error" id={b.errorId}>
      <span className="visually-hidden">Error: </span>
      {b.error}
    </p>
  ) : null;
}

function Field({ b, label, optional, help, children }: { b: Bound; label: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  return (
    <div className={`field${b.error ? ' field--error' : ''}`}>
      <label className="field-label" htmlFor={b.id}>
        {label}
        {optional ? <span className="optional"> (optional)</span> : null}
      </label>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      <ErrorLine b={b} />
      {children}
    </div>
  );
}

function Group({ b, legend, optional, help, className = 'pills', children }: { b: Bound; legend: string; optional?: boolean; help?: string | null; className?: string; children: ReactNode }) {
  const describedBy = [help ? `${b.id}-help` : null, b.error ? b.errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={`field${b.error ? ' field--error' : ''}`} aria-describedby={describedBy}>
      <legend className="field-label">
        {legend}
        {optional ? <span className="optional"> (optional)</span> : null}
      </legend>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      <ErrorLine b={b} />
      <div className={className}>{children}</div>
    </fieldset>
  );
}

function Pill({ id, type, name, checked, onChange, children }: { id?: string; type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={`pill pill--${type}`}>
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} />
      <span className="pill-mark" aria-hidden="true" />
      <span className="pill-label">{children}</span>
    </label>
  );
}

/** A whole number with − and + buttons beside it (bedrooms, floors…): quick on a phone, typable on a keyboard. */
function Counter({ q, b, value, set }: { q: FormQuestion; b: Bound; value: string; set: (v: string) => void }) {
  const min = q.config.min ?? 0;
  const max = q.config.max ?? 999;
  const n = /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
  const step = (d: number) => set(String(Math.min(max, Math.max(min, (n ?? (d > 0 ? min - 1 : min + 1)) + d))));
  const noun = q.label.replace(/\?$/, '').toLowerCase();
  return (
    <span className="counter">
      <button type="button" className="counter-button" onClick={() => step(-1)} disabled={n !== null && n <= min} aria-label={`One less: ${noun}`}>
        <span aria-hidden="true">−</span>
      </button>
      <input {...b.inputProps} className="input counter-input" type="text" inputMode="numeric" autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />
      <button type="button" className="counter-button" onClick={() => step(1)} disabled={n !== null && n >= max} aria-label={`One more: ${noun}`}>
        <span aria-hidden="true">+</span>
      </button>
    </span>
  );
}

function Question({ q, state, form, units }: { q: FormQuestion; state: InquiryFormState; form: InquiryFormController; units: 'metric' | 'imperial' }) {
  const field = `answers.${q.key}`;
  const b = bindField(form, state, field, { helpId: q.help ? `${fieldDomId(field)}-help` : undefined });
  const draft = state.values.answers[q.key];
  const optional = !q.required;
  const set = (value: Parameters<InquiryFormController['setAnswer']>[1]) => form.setAnswer(q.key, value);
  switch (q.kind) {
    case 'select':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          {q.options.map((o, i) => (
            <Pill key={o.id} id={i === 0 ? b.id : undefined} type="radio" name={b.id} checked={draft === o.id} onChange={() => set(o.id)}>
              {o.label}
            </Pill>
          ))}
        </Group>
      );
    case 'multiSelect': {
      const chosen = Array.isArray(draft) ? draft : [];
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help ?? 'Choose all that apply.'}>
          {q.options.map((o, i) => (
            <Pill key={o.id} id={i === 0 ? b.id : undefined} type="checkbox" name={b.id} checked={chosen.includes(o.id)} onChange={() => set(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])}>
              {o.label}
            </Pill>
          ))}
        </Group>
      );
    }
    case 'yesNo':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Pill id={b.id} type="radio" name={b.id} checked={draft === true} onChange={() => set(true)}>
            Yes
          </Pill>
          <Pill type="radio" name={b.id} checked={draft === false} onChange={() => set(false)}>
            No
          </Pill>
        </Group>
      );
    case 'number': {
      const value = typeof draft === 'string' ? draft : '';
      if (q.config.unit === 'count' && q.config.integer) {
        return (
          <Field b={b} label={q.label} optional={optional} help={q.help}>
            <Counter q={q} b={b} value={value} set={set} />
          </Field>
        );
      }
      const unit = q.config.unit === 'area' ? (units === 'imperial' ? 'sq ft' : 'm²') : q.config.unit === 'length' ? (units === 'imperial' ? 'ft' : 'm') : null;
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className="input-unit">
            <input {...b.inputProps} className="input input--short" type="text" inputMode={q.config.integer ? 'numeric' : 'decimal'} autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />
            {unit ? <span className="unit">{unit}</span> : null}
          </span>
        </Field>
      );
    }
    case 'longText':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <textarea {...b.inputProps} className="input" rows={4} maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'date':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input input--short" type="date" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'place': {
      const place = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : { area: '', postcode: '' };
      const area = bindField(form, state, `${field}.area`);
      const postcode = bindField(form, state, `${field}.postcode`);
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help} className="field-stack">
          <Field b={area} label="Area or town">
            <input {...area.inputProps} className="input" type="text" value={place.area} onChange={(e) => set({ ...place, area: e.target.value })} />
          </Field>
          <Field b={postcode} label="Postcode" optional>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" value={place.postcode} onChange={(e) => set({ ...place, postcode: e.target.value })} />
          </Field>
        </Group>
      );
    }
    default:
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input" type="text" maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
  }
}

/** One answer as the folded summary shows it, or null when there is none. */
function display(q: FormQuestion, draft: unknown, units: 'metric' | 'imperial'): string | null {
  if (draft === null || draft === undefined || draft === '') return null;
  if (q.kind === 'select') return q.options.find((o) => o.id === draft)?.label ?? null;
  if (q.kind === 'multiSelect') return Array.isArray(draft) && draft.length ? q.options.filter((o) => draft.includes(o.id)).map((o) => o.label).join(', ') : null;
  if (q.kind === 'yesNo') return draft === true ? `${q.label.replace(/\?$/, '')}: yes` : draft === false ? `${q.label.replace(/\?$/, '')}: no` : null;
  if (q.kind === 'place' && typeof draft === 'object') {
    const p = draft as { area: string; postcode: string };
    return [p.area, p.postcode].filter((x) => x.trim()).join(', ') || null;
  }
  if (q.kind === 'number' && q.config.unit === 'area') return `${String(draft)} ${units === 'imperial' ? 'sq ft' : 'm²'}`;
  if (q.kind === 'number' && q.config.unit === 'count') return `${q.label}: ${String(draft)}`;
  const s = String(draft).trim();
  return s ? (s.length > 60 ? `${s.slice(0, 57)}…` : s) : null;
}

export function QuoteForm({ engine, turnstileSiteKey = null }: { engine: ServiceEngine; turnstileSiteKey?: string | null }) {
  const { data } = useSite();
  const initialService = useRef(new URLSearchParams(location.search).get('service')).current;
  // Off (no site key): no challenge, no markup, no script. Demo and preview: the engine's simulated check.
  const turnstile = useTurnstile({ siteKey: turnstileSiteKey, engine });
  const [state, form] = useInquiryForm({ engine, initialService, sourcePage: location.pathname, challenge: turnstile.challenge, announcements: CHECK_SAYS });
  // `open`: the card being answered, or LAST once every card has been answered (ready to send).
  const [open, setOpen] = useState(0);
  const [reached, setReached] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const headingRefs = useRef<Array<HTMLElement | null>>([]);
  const pendingFocus = useRef<string | null>(null);
  const handled = useRef<InquiryFormState | null>(null);
  const moved = useRef(false);

  const f = state.form;
  const service = f?.services.find((s) => s.slug === state.service) ?? null;
  const units = f?.units ?? 'metric';
  const demo = engine.mode === 'demo';
  const b = data.business;

  const cardFields = (n: number): string[] => {
    if (!f) return [];
    if (n === 0) return ['service'];
    if (n === 1) return service?.questions.map((q) => `answers.${q.key}`) ?? [];
    if (n === 2) return [...(['area', 'postcode', 'address'] as const).filter((p) => f.location[p] !== 'hidden').map((p) => `location.${p}`), ...(f.description !== 'hidden' ? ['description'] : [])];
    if (n === 3) return ['contact.name', 'contact.email', 'contact.phone', 'contact.emailOrPhone', 'contact.preferred', ...(f.consent ? ['consent'] : [])];
    return [];
  };
  const cardOf = (field: string): number | null => {
    if (field.startsWith('answers.')) return 1;
    for (let n = 0; n < LAST; n++) if (cardFields(n).some((s) => field === s || field.startsWith(`${s}.`))) return n;
    return null;
  };
  const focusField = (field: string) => {
    const el = document.getElementById(fieldDomId(field)) ?? document.getElementById(fieldDomId(field.replace(/\.(area|postcode)$/, '')));
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // The controller asks for focus after a submission (an invalid field, the receipt…): open its card first.
  useEffect(() => {
    if (!state.focus || handled.current === state) return;
    handled.current = state;
    const target = state.focus;
    const n = cardOf(target);
    if (n !== null && n !== open) {
      pendingFocus.current = target;
      setOpen(n);
      return;
    }
    requestAnimationFrame(() => focusField(target));
  });
  useEffect(() => {
    if (pendingFocus.current) {
      const target = pendingFocus.current;
      pendingFocus.current = null;
      requestAnimationFrame(() => focusField(target));
    } else if (moved.current) {
      const heading = headingRefs.current[open];
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    moved.current = false;
  }, [open]);

  // Arriving from a service's "Get a quote" link: that card is already answered, so start at the next one.
  const skipped = useRef(false);
  useEffect(() => {
    if (skipped.current || state.status !== 'ready' || !initialService) return;
    skipped.current = true;
    if (state.service === initialService) {
      setReached(1);
      setOpen(1);
    }
  }, [state.status, state.service, initialService]);

  // The list of a card's problems goes once they are all fixed.
  useEffect(() => {
    if (stepErrors.length && !stepErrors.some((k) => state.errors[k])) setStepErrors([]);
  }, [state, stepErrors]);

  const go = (n: number) => {
    setStepErrors([]);
    moved.current = true;
    setOpen(n);
  };
  const next = () => {
    const fields = cardFields(open);
    for (const field of fields) form.touch(field);
    const errors = Object.keys(form.getState().errors).filter((k) => fields.some((s) => k === s || k.startsWith(`${s}.`)));
    if (errors.length) {
      setStepErrors(errors);
      requestAnimationFrame(() => focusField(errors[0]!));
      return;
    }
    const after = Math.max(reached, open + 1);
    setReached(after);
    // Changing an earlier card returns straight to the review once everything has been answered.
    go(after >= LAST ? LAST : open + 1);
  };

  const contactBlock = (
    <ul className="plain-list contact-alt">
      {b.phone ? (
        <li>
          <a href={telHref(b.phone)}>{b.phone}</a>
        </li>
      ) : null}
      {b.email ? (
        <li>
          <a href={`mailto:${b.email}`}>{b.email}</a>
        </li>
      ) : null}
    </ul>
  );

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div aria-busy="true">
        <InquiryAnnouncer state={state} />
        <QuoteSkeleton />
      </div>
    );
  }
  if (state.status === 'unavailable') {
    return (
      <div className="form-note">
        <InquiryAnnouncer state={state} />
        <h2 className="form-note-title">The form could not be loaded</h2>
        <p>{state.loadError?.code === 'NETWORK' ? 'Check your connection and try again.' : 'Please try again in a moment.'} You can also call or email us:</p>
        {contactBlock}
        <button type="button" className="button button--primary" onClick={() => void form.load()}>
          Try again
        </button>
      </div>
    );
  }
  if (state.status === 'paused' || (f && !f.accepting && state.status !== 'submitted')) {
    return (
      <div className="form-note">
        <InquiryAnnouncer state={state} />
        <h2 className="form-note-title">Online requests are paused</h2>
        <p>We are not taking requests through the website right now. Please call or email instead:</p>
        {contactBlock}
      </div>
    );
  }
  if (state.status === 'submitted' && state.receipt) {
    const received = new Intl.DateTimeFormat(b.locale || 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: b.timezone || undefined }).format(new Date(state.receipt.receivedAt));
    const preferred = state.values.contact.preferred;
    return (
      <div className="receipt" id={fieldDomId('receipt')} tabIndex={-1}>
        <InquiryAnnouncer state={state} />
        <p className="receipt-kicker">{demo ? 'Demo request recorded' : 'Request received'}</p>
        <h2 className="receipt-title">{demo ? 'Recorded in this demo — not sent to anyone.' : 'Thank you — we have your request.'}</h2>
        {demo ? <p className="demo-note">{DEMO_NOTICE.receipt}</p> : null}
        <dl className="facts facts--column">
          <div>
            <dt>Reference</dt>
            <dd className="receipt-reference">{state.receipt.reference}</dd>
          </div>
          <div>
            <dt>Received</dt>
            <dd>{received}</dd>
          </div>
        </dl>
        <h3 className="receipt-next">What happens next</h3>
        <ol className="next-steps">
          <li>We read your request and reply{preferred ? ` by ${METHOD_LABEL[preferred].toLowerCase()}` : ''} — with a question, a visit, or straight away with a quotation.</li>
          <li>You receive a written quotation: what is cleaned, how long it takes, the price.</li>
          <li>Nothing is booked unless you accept the quotation.</li>
        </ol>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            form.reset();
            setReached(0);
            go(0);
          }}
        >
          Start another request
        </button>
      </div>
    );
  }
  if (!f) return null;

  const values = state.values;
  const bf = (field: string, help = false) => bindField(form, state, field, help ? { helpId: `${fieldDomId(field)}-help` } : {});
  const area = bf('location.area', data.areas.length > 0);
  const postcode = bf('location.postcode');
  const address = bf('location.address');
  const notes = bf('description', true);
  const name = bf('contact.name');
  const email = bf('contact.email');
  const phone = bf('contact.phone', f.contact.mode === 'email_or_phone');
  const serviceField = bf('service');

  const summaries: string[] = [
    service?.name ?? '—',
    service ? service.questions.map((q) => display(q, values.answers[q.key], units)).filter(Boolean).join(' · ') || 'No details given' : '—',
    [values.location.area, values.location.postcode, values.location.address].filter((x) => x.trim()).join(', ') || '—',
    [values.contact.name, values.contact.email, values.contact.phone].filter((x) => x.trim()).join(' · ') + (values.contact.preferred ? ` — reply by ${METHOD_LABEL[values.contact.preferred].toLowerCase()}` : ''),
  ];

  const errorSummary = stepErrors.length ? (
    <div className="error-summary" role="alert">
      <p>
        <strong>Check {stepErrors.length === 1 ? 'this answer' : `these ${stepErrors.length} answers`}:</strong>
      </p>
      <ul>
        {stepErrors.map((k) => (
          <li key={k}>
            <a
              href={`#${fieldDomId(k)}`}
              onClick={(e) => {
                e.preventDefault();
                focusField(k);
              }}
            >
              {state.errors[k] ?? 'Check this answer.'}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  /** One card: open (its fields), answered (folded to a summary), or later (just its name). */
  const card = (n: number, body: ReactNode) => {
    const isOpen = open === n;
    const answered = !isOpen && n < reached;
    const label = CARDS[n]!;
    return (
      <section className={`fold ${isOpen ? 'fold--open' : answered ? 'fold--done' : 'fold--later'}`} aria-labelledby={`fold-${n}-title`}>
        <h2
          className="fold-head"
          id={`fold-${n}-title`}
          ref={(el) => {
            headingRefs.current[n] = el;
          }}
          tabIndex={-1}
        >
          <span className="fold-no" aria-hidden="true">
            {answered ? '✓' : n + 1}
          </span>{' '}
          <span className="visually-hidden">
            Part {n + 1} of {CARDS.length}
            {answered ? ', answered' : ''}:{' '}
          </span>
          <span className="fold-title">{label}</span>
        </h2>
        {answered ? (
          <div className="fold-summary">
            <p>{summaries[n]}</p>
            <button type="button" className="link-button" onClick={() => go(n)}>
              Change<span className="visually-hidden"> {label.toLowerCase()}</span>
            </button>
          </div>
        ) : null}
        <div className="fold-body" hidden={!isOpen}>
          {isOpen ? errorSummary : null}
          {body}
          <div className="fold-actions">
            <button type="submit" className="button button--primary button--large">
              Continue
            </button>
            {n > 0 ? (
              <button type="button" className="button button--quiet" onClick={() => go(n - 1)}>
                Back
              </button>
            ) : null}
          </div>
        </div>
      </section>
    );
  };

  return (
    <form
      className="fold-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (open < LAST) next();
        else void form.submit();
      }}
    >
      <InquiryAnnouncer state={state} />
      {state.urgent && f.urgentNotice ? (
        <div className="notice notice--urgent" role="note">
          <p>{f.urgentNotice}</p>
          {b.phone ? (
            <p>
              <a href={telHref(b.phone)}>Call {b.phone}</a>
            </p>
          ) : null}
        </div>
      ) : null}
      {state.status === 'review' ? (
        <div className="notice" id={fieldDomId('changes')} tabIndex={-1}>
          <p>
            <strong>The form changed while you were filling it in.</strong> Check these answers, then send again:
          </p>
          <ul>
            {state.changes.map((c, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    const n = cardOf(c.field);
                    if (n !== null) go(n);
                  }}
                >
                  {c.label ?? FIELD_NAMES[c.field] ?? 'An answer'}
                </button>{' '}
                — {c.kind === 'service_unavailable' ? 'this service is no longer offered online' : c.kind === 'answer_removed' ? 'an option you chose was removed' : c.kind === 'newly_required' ? 'now needs an answer' : c.kind === 'field_hidden' ? 'no longer asked' : 'the consent text changed'}
              </li>
            ))}
          </ul>
          <button type="button" className="button button--quiet" onClick={() => form.confirmReview()}>
            I’ve checked them
          </button>
        </div>
      ) : null}

      {card(
        0,
        <fieldset className={`field service-pick${serviceField.error ? ' field--error' : ''}`} aria-describedby={serviceField.error ? serviceField.errorId : undefined}>
          <legend className="field-label">Which clean?</legend>
          <ErrorLine b={serviceField} />
          {grouped(f.services).map((g, gi) => (
            <div key={g.door} className="service-group" role="group" aria-labelledby={`service-group-${g.door}`}>
              <p className="service-group-title" id={`service-group-${g.door}`}>
                {DOOR_HEADINGS[g.door]}
              </p>
              <div className="service-options">
                {g.items.map((s, i) => (
                  <label key={s.slug} className="service-option">
                    <input id={gi === 0 && i === 0 ? fieldDomId('service') : undefined} type="radio" name="service" checked={state.service === s.slug} onChange={() => form.selectService(s.slug)} />
                    <span className="service-option-dot" aria-hidden="true" />
                    <span className="service-option-name">{s.name}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>,
      )}

      {card(
        1,
        service?.questions.length ? (
          <div className="field-stack">
            {service.questions.map((q) => (
              <Question key={q.key} q={q} state={state} form={form} units={units} />
            ))}
          </div>
        ) : (
          <p className="field-help">{service ? 'Nothing more to ask about this service.' : 'Choose a clean first.'}</p>
        ),
      )}

      {card(
        2,
        <div className="field-stack">
          {f.location.area !== 'hidden' ? (
            <Field b={area} label="Area or neighbourhood" optional={f.location.area !== 'required'} help={data.areas.length ? `For example ${data.areas.slice(0, 3).map((a) => a.name).join(', ')}.` : null}>
              <input {...area.inputProps} className="input" type="text" autoComplete="address-level2" list={data.areas.length ? 'area-suggestions' : undefined} value={values.location.area} onChange={(e) => form.setLocation('area', e.target.value)} />
              {data.areas.length ? (
                <datalist id="area-suggestions">
                  {data.areas.map((a) => (
                    <option key={a.name} value={a.name} />
                  ))}
                </datalist>
              ) : null}
            </Field>
          ) : null}
          {f.location.postcode !== 'hidden' ? (
            <Field b={postcode} label="Postcode" optional={f.location.postcode !== 'required'}>
              <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="postal-code" value={values.location.postcode} onChange={(e) => form.setLocation('postcode', e.target.value)} />
            </Field>
          ) : null}
          {f.location.address !== 'hidden' ? (
            <Field b={address} label="Address" optional={f.location.address !== 'required'}>
              <input {...address.inputProps} className="input" type="text" autoComplete="street-address" value={values.location.address} onChange={(e) => form.setLocation('address', e.target.value)} />
            </Field>
          ) : null}
          {f.description !== 'hidden' ? (
            <Field b={notes} label="Anything else we should know?" optional={f.description !== 'required'} help="Stairs, parking, a room to skip, products to avoid. Please don’t include key-safe or alarm codes, or when the property is empty — access is arranged in person later.">
              <textarea {...notes.inputProps} className="input" rows={4} value={values.description} onChange={(e) => form.setDescription(e.target.value)} />
            </Field>
          ) : null}
        </div>,
      )}

      {card(
        3,
        <div className="field-stack">
          <Field b={name} label="Your name">
            <input {...name.inputProps} className="input" type="text" autoComplete="name" value={values.contact.name} onChange={(e) => form.setContact('name', e.target.value)} />
          </Field>
          {state.errors['contact.emailOrPhone'] ? (
            <p className="field-error field-error--block" id={fieldDomId('contact.emailOrPhone')} tabIndex={-1}>
              {state.errors['contact.emailOrPhone']}
            </p>
          ) : null}
          <div className="field-pair">
            <Field b={email} label="Email" optional={f.contact.mode === 'phone_required' || f.contact.mode === 'email_or_phone'}>
              <input {...email.inputProps} className="input" type="email" autoComplete="email" spellCheck={false} value={values.contact.email} onChange={(e) => form.setContact('email', e.target.value)} />
            </Field>
            <Field b={phone} label="Phone" optional={f.contact.mode === 'email_required' || f.contact.mode === 'email_or_phone'} help={f.contact.mode === 'email_or_phone' ? 'An email address or a phone number is enough.' : null}>
              <input {...phone.inputProps} className="input" type="tel" autoComplete="tel" value={values.contact.phone} onChange={(e) => form.setContact('phone', e.target.value)} />
            </Field>
          </div>
          {f.contact.preferred.length > 1 ? (
            <Group b={bindField(form, state, 'contact.preferred')} legend="How should we reply?" optional>
              {f.contact.preferred.map((m, i) => (
                <Pill key={m} id={i === 0 ? fieldDomId('contact.preferred') : undefined} type="radio" name="preferred" checked={values.contact.preferred === m} onChange={() => form.setContact('preferred', m)}>
                  {METHOD_LABEL[m]}
                </Pill>
              ))}
            </Group>
          ) : null}
          {f.consent ? (
            <div className={`field${state.errors.consent ? ' field--error' : ''}`}>
              {state.errors.consent ? (
                <p className="field-error" id={`${fieldDomId('consent')}-error`}>
                  {state.errors.consent}
                </p>
              ) : null}
              <label className="pill pill--checkbox pill--block">
                <input id={fieldDomId('consent')} type="checkbox" checked={values.consent} onChange={(e) => form.setConsent(e.target.checked)} aria-describedby={state.errors.consent ? `${fieldDomId('consent')}-error` : undefined} />
                <span className="pill-mark" aria-hidden="true" />
                <span className="pill-label">
                  {f.consent.text}
                  {f.consent.privacyPolicyUrl ? (
                    <>
                      {' '}
                      <a href={f.consent.privacyPolicyUrl}>Privacy</a>
                    </>
                  ) : null}
                </span>
              </label>
            </div>
          ) : null}
          <div className="hp" aria-hidden="true">
            <label>
              Leave this empty
              <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setHoneypot(e.target.value)} />
            </label>
          </div>
        </div>,
      )}

      <section className={`send${open === LAST ? ' send--ready' : ''}`} aria-labelledby="send-title" hidden={open !== LAST}>
        <h2
          className="send-title"
          id="send-title"
          ref={(el) => {
            headingRefs.current[LAST] = el;
          }}
          tabIndex={-1}
        >
          Ready to send
        </h2>
        <div className="send-terms">
          <p>
            <strong>This asks for a quotation — it is not a booking.</strong> Nothing is scheduled, charged or agreed. We reply with a question, a visit or a written quotation, and you decide.
          </p>
          {f.acknowledgment && !demo ? <p>If you give an email address, a confirmation is normally sent to it.</p> : null}
          {demo ? <p className="demo-note">{DEMO_NOTICE.website}</p> : null}
        </div>
        {open === LAST ? <Turnstile turnstile={turnstile} className="send-check" unavailableText="The security check couldn’t load. Please reload the page, or call or email us." /> : null}
        {state.submitError && (state.submitError.code === 'PREVIEW_MODE' || state.submitError.code === 'NOT_CONFIGURED') ? (
          <div className="notice" id={fieldDomId('submit-error')} tabIndex={-1} role="status">
            <p>
              <strong>Preview — nothing was sent or saved.</strong> The form works once the website is connected to its Supabase project (README, steps 5–7).
            </p>
          </div>
        ) : state.submitError ? (
          <div className="notice notice--error" id={fieldDomId('submit-error')} tabIndex={-1} role="alert">
            {state.retrySafe ? (
              <p>We could not confirm that your request arrived. Check your connection and send again — it will not be sent twice.</p>
            ) : state.submitError.code === 'RATE_LIMITED' ? (
              <p>Too many requests have been sent from this connection. Please wait a few minutes, or call or email us.</p>
            ) : state.submitError.code === 'VERIFICATION_REQUIRED' ? (
              <p>{CHECK_SAYS.challengeRequired}</p>
            ) : state.submitError.code === 'VERIFICATION_FAILED' ? (
              <p>{CHECK_SAYS.challengeFailed}</p>
            ) : state.submitError.code === 'VERIFICATION_UNAVAILABLE' ? (
              <p>{CHECK_SAYS.challengeUnavailable}</p>
            ) : (
              <p>Your request could not be sent. Please try again, or call or email us.</p>
            )}
          </div>
        ) : null}
        <button type="submit" className="button button--primary button--large button--send" disabled={state.status === 'submitting'}>
          {state.status === 'submitting' ? 'Sending…' : state.submitError && state.retrySafe ? 'Send again' : 'Send request'}
        </button>
      </section>
    </form>
  );
}
