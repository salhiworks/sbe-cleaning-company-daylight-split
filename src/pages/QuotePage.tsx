import { useMounted, useSite } from '../site/context';
import { text } from '../site/model';
import { Faq, PageHead } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <PageHead eyebrow={text(data.values, 'home.primaryCta') || 'Get a quote'} title="Tell us about your space" intro="Four short parts — the clean, the space, where, and how to reach you. About two minutes." />
      <div className="quote-layout">
        <div className="quote-main">
          {mounted && env.engine ? (
            <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
          ) : (
            <div aria-busy="true">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only form-note">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can ask for a quotation by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}.
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
        <aside className="quote-aside" aria-label="About asking for a quote">
          <section className="aside-card aside-card--lemon">
            <h2 className="aside-title">A quote, not a booking</h2>
            <p>Sending this asks for a quotation. Nothing is scheduled or charged, and you are not agreeing to any work or price.</p>
          </section>
          <section className="aside-card">
            <h2 className="aside-title">We never ask for</h2>
            <ul className="never-list">
              <li>Key-safe or door codes</li>
              <li>Alarm details or where a key is kept</li>
              <li>When your home will be empty</li>
              <li>Card or bank details</li>
            </ul>
            <p className="aside-small">Access is arranged with you in person, after you accept a quotation.</p>
          </section>
          {b.phone || b.email ? (
            <section className="aside-card">
              <h2 className="aside-title">Rather talk?</h2>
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
            </section>
          ) : null}
        </aside>
      </div>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
