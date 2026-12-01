import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { coverImage, doorOf, imagePairs, lines, list, paragraphs, servicesByDoor, text } from '../site/model';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';

/** The bundled photograph for each of the six default services (used until the owner uploads one). */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  'regular-home-cleaning': 'wiping-table',
  'deep-cleaning': 'cabinet-handles',
  'move-in-move-out-cleaning': 'moving-boxes',
  'office-cleaning': 'meeting-room',
  'communal-area-cleaning': 'building-corridor',
  'after-builders-cleaning': 'after-builders',
};

export function ServiceImage({ service, sizes, priority, className }: { service: Service; sizes: string; priority?: boolean; className?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  return bundled ? <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} /> : <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £55", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

export const DOOR_LABEL = { home: 'Home', work: 'Workplace', both: 'Home or workplace', other: 'Service' } as const;

/** A small label naming the door a service belongs to. */
export function DoorTag({ slug }: { slug: string }) {
  const door = doorOf(slug);
  return <span className={`door-pill door-pill--${door}`}>{DOOR_LABEL[door]}</span>;
}

export function ServiceCard({ service, headingLevel = 3 }: { service: Service; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const price = priceOf(service, data.business);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <li className="service-card">
      <a href={href(`/services/${service.slug}/`)} className="service-card-link">
        <ServiceImage service={service} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" className="service-card-image" />
        <span className="service-card-body">
          <DoorTag slug={service.slug} />
          <Heading className="service-card-name">{service.name}</Heading>
          {service.summary ? <span className="service-card-summary">{service.summary}</span> : null}
          <span className="service-card-price">{price ?? service.priceNote ?? ''}</span>
        </span>
      </a>
    </li>
  );
}

/** Every service as cards, homes first (the owner's order inside each door). */
export function ServiceGrid({ services, headingLevel = 3 }: { services: Service[]; headingLevel?: 2 | 3 }) {
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  const g = servicesByDoor(services);
  return (
    <ul className="service-grid">
      {[...g.home, ...g.both, ...g.work, ...g.other].map((s) => (
        <ServiceCard key={s.slug} service={s} headingLevel={headingLevel} />
      ))}
    </ul>
  );
}

export function ExampleCard({ project, sizes, headingLevel = 3 }: { project: ProjectSummary; sizes: string; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="example-card">
      <a href={href(`/projects/${project.slug}/`)} className="example-card-link">
        <div className="example-card-image">
          {cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <div className="picture-blank" aria-hidden="true" />}
          <span className="example-card-tags" aria-hidden="true">
            {hasPair ? <span className="tag">Before / after</span> : null}
            {data.mode !== 'live' ? <span className="tag tag--quiet">Example</span> : null}
          </span>
        </div>
        <Heading className="example-card-title">{project.title}</Heading>
      </a>
      {project.summary ? <p className="example-card-summary">{project.summary}</p> : null}
      {project.services.length ? <p className="example-card-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and
 * screen reader friendly). Only for genuine pairs an owner uploads.
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption>Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption>After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** "What a regular visit covers": a checklist per room. */
export function Covers() {
  const { data } = useSite();
  const rooms = list<{ room?: string; tasks?: string }>(data.values, 'covers.items').filter((r) => (r.room ?? '').trim());
  if (!rooms.length) return null;
  return (
    <section className="section covers" aria-labelledby="covers-title">
      <div className="section-head">
        <h2 id="covers-title" className="section-title">
          {text(data.values, 'covers.title') || 'What a regular visit covers'}
        </h2>
      </div>
      <ul className="covers-grid">
        {rooms.map((r, i) => (
          <li key={i} className="covers-room">
            <h3 className="covers-room-name">{r.room}</h3>
            <ul className="checklist">
              {lines(r.tasks ?? '').map((t, j) => (
                <li key={j}>{t}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Process() {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="section-head">
        <h2 id="process-title" className="section-title">
          {text(data.values, 'process.title') || 'From question to quotation'}
        </h2>
      </div>
      <ol className="process-steps">
        {steps.map((s, i) => (
          <li key={i} className="process-step">
            <span className="process-number" aria-hidden="true">
              {i + 1}
            </span>
            <h3>{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId} className="section-title">
          {text(data.values, 'faq.title') || 'Good to know'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>{q.question}</summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingBand({ service }: { service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = text(data.values, 'home.closingTitle');
  const body = text(data.values, 'home.closingBody');
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing-inner">
        <h2 id="closing-title" className="closing-title">
          {heading || 'Tell us about your space.'}
        </h2>
        {body ? <p className="closing-body">{body}</p> : null}
        <a className="button button--ink button--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
          {text(data.values, 'home.primaryCta') || 'Get a quote'}
        </a>
      </div>
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h1 className="page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}
