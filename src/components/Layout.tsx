import type { ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { useHref, useSite } from '../site/context';
import { flag, image, servicesByDoor, text } from '../site/model';
import { MediaPicture } from './Picture';

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

/** The wordmark: a small rising sun over a horizon line, then the name. */
export function Wordmark({ name }: { name: string }) {
  return (
    <span className="wordmark">
      <svg className="wordmark-mark" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
        <circle cx="14" cy="15" r="7.5" />
        <path d="M3 15.5h22" />
      </svg>
      <span className="wordmark-name">{name}</span>
    </span>
  );
}

function Brand() {
  const { data } = useSite();
  const href = useHref();
  const logo = image(data.values, 'brand.logo');
  const descriptor = text(data.values, 'brand.descriptor');
  return (
    <a className="brand" href={href('/')}>
      {logo ? <MediaPicture image={logo} sizes="200px" className="brand-logo" alt={data.business.name} priority /> : <Wordmark name={data.business.name} />}
      {descriptor ? <span className="brand-descriptor">{descriptor}</span> : null}
    </a>
  );
}

function NavLinks({ withQuote = false }: { withQuote?: boolean }) {
  const { data, route } = useSite();
  const href = useHref();
  const links: Array<{ path: string; label: string; current: boolean }> = [
    { path: '/services/', label: 'Services', current: route.kind === 'services' || route.kind === 'service' },
    ...(data.projects.length ? [{ path: '/projects/', label: 'Spaces', current: route.kind === 'projects' || route.kind === 'project' }] : []),
    { path: '/about/', label: 'About', current: route.kind === 'about' },
    { path: '/areas/', label: 'Areas', current: route.kind === 'areas' },
    { path: '/contact/', label: 'Contact', current: route.kind === 'contact' },
  ];
  return (
    <ul>
      {links.map((l) => (
        <li key={l.path}>
          <a href={href(l.path)} aria-current={l.current ? 'page' : undefined}>
            {l.label}
          </a>
        </li>
      ))}
      {withQuote ? (
        <li className="nav-sheet-quote">
          <a href={href('/quote/')} aria-current={route.kind === 'quote' ? 'page' : undefined}>
            {text(data.values, 'home.primaryCta') || 'Get a quote'}
          </a>
        </li>
      ) : null}
    </ul>
  );
}

function ModeBanner() {
  const { data } = useSite();
  const href = useHref();
  if (data.preview) {
    return (
      <div className="mode-banner mode-banner--preview" role="note">
        <p>
          {data.preview === 'draft' ? (
            <>
              <strong>Draft preview.</strong> Only you see these changes until you publish them in the dashboard.
            </>
          ) : (
            <>
              <strong>The draft could not be shown</strong> — {data.preview === 'mfa_required' ? 'finish the two-step sign-in in the dashboard first' : 'sign in to the dashboard in this browser first'}. This is the published website.
            </>
          )}{' '}
          <a href={href('/admin/')}>Open the dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'demo') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Demo website.</strong> {DEMO_NOTICE.website.replace(/^This is a demo website\.\s*/, '')}{' '}
          <a href={href('/admin/')}>Open the demo dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'preview') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Preview.</strong> Sample content from the starter — nothing you send here is recorded. Connect Supabase to go live.
        </p>
      </div>
    );
  }
  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  const { data, route } = useSite();
  const href = useHref();
  const cta = text(data.values, 'home.primaryCta') || 'Get a quote';
  const phone = data.business.phone;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ModeBanner />
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className="nav-wide" aria-label="Main">
            <NavLinks />
          </nav>
          <div className="topbar-actions">
            {phone ? (
              <a className="topbar-phone" href={telHref(phone)}>
                <span className="visually-hidden">Call </span>
                {phone}
              </a>
            ) : null}
            {route.kind !== 'quote' ? (
              <a className="button button--primary topbar-cta" href={href('/quote/')}>
                {cta}
              </a>
            ) : null}
          </div>
          <details className="nav-sheet">
            <summary>
              <span className="nav-sheet-label">Menu</span>
              <span className="nav-sheet-icon" aria-hidden="true" />
            </summary>
            <nav aria-label="Main">
              <NavLinks withQuote />
            </nav>
          </details>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const note = text(data.values, 'footer.note');
  const legal = text(data.values, 'footer.legal');
  const instagram = text(data.values, 'footer.instagram');
  const hours = text(data.values, 'contact.hours');
  const groups = servicesByDoor(data.services);
  const serviceLinks = [...groups.home, ...groups.work, ...groups.both, ...groups.other];
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Wordmark name={b.name} />
          {note ? <p>{note}</p> : null}
          <a className="button button--primary" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Get a quote'}
          </a>
        </div>
        <div className="footer-col">
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-list">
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
            {b.address ? <li>{b.address}</li> : null}
            {hours ? <li>{hours}</li> : null}
          </ul>
        </div>
        {serviceLinks.length ? (
          <div className="footer-col">
            <h2 className="footer-heading">Services</h2>
            <ul className="footer-list">
              {serviceLinks.map((s) => (
                <li key={s.slug}>
                  <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="footer-col">
          <h2 className="footer-heading">Pages</h2>
          <ul className="footer-list">
            <li>
              <a href={href('/services/')}>Services</a>
            </li>
            {data.projects.length ? (
              <li>
                <a href={href('/projects/')}>Spaces we look after</a>
              </li>
            ) : null}
            <li>
              <a href={href('/about/')}>About</a>
            </li>
            <li>
              <a href={href('/areas/')}>Areas</a>
            </li>
            <li>
              <a href={href('/contact/')}>Contact</a>
            </li>
            <li>
              <a href={href('/privacy/')}>Privacy and your request</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-base">
        <p>© {b.name}</p>
        {legal ? <p>{legal}</p> : null}
        {instagram ? (
          <p>
            <a href={instagram} rel="me noopener">
              Instagram
            </a>
          </p>
        ) : null}
        {flag(data.values, 'footer.ownerLink') ? (
          <p>
            <a href={href('/admin/')} rel="nofollow">
              Owner sign-in
            </a>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
