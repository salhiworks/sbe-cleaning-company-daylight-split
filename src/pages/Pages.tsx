import { useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { doorOf, image, imagePairs, list, monthLabel, paragraphs, servicesByDoor, splitDescription, text } from '../site/model';
import { BundledPicture, MediaPicture } from '../components/Picture';
import { BeforeAfter, ClosingBand, Covers, DoorTag, ExampleCard, Faq, PageHead, Process, ServiceGrid, ServiceImage, priceOf } from '../components/Blocks';
import { Threshold } from '../components/Threshold';
import { telHref } from '../components/Layout';
import type { ProjectSummary, Service } from '@profitstudio/service-business-engine';

// ---- Home -------------------------------------------------------------------

export function HomePage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const featured = data.projects.filter((p) => p.featured);
  const work = (featured.length ? featured : data.projects).slice(0, 3);
  return (
    <>
      <Threshold />
      <Covers />
      <section className="section" aria-labelledby="services-title">
        <div className="section-head section-head--split">
          <h2 id="services-title" className="section-title">
            {text(v, 'home.servicesTitle') || 'Services'}
          </h2>
          {text(v, 'home.servicesIntro') ? <p className="section-intro">{text(v, 'home.servicesIntro')}</p> : null}
        </div>
        <ServiceGrid services={data.services} />
      </section>
      <Process />
      {work.length ? (
        <section className="section" aria-labelledby="work-title">
          <div className="section-head section-head--split">
            <h2 id="work-title" className="section-title">
              {text(v, 'home.workTitle') || 'Spaces we look after'}
            </h2>
            {text(v, 'home.workIntro') ? <p className="section-intro">{text(v, 'home.workIntro')}</p> : null}
          </div>
          <div className="example-grid">
            {work.map((p) => (
              <ExampleCard key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" />
            ))}
          </div>
          {data.projects.length > work.length ? (
            <p className="section-more">
              <a className="link-arrow" href={href('/projects/')}>
                All spaces
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      {data.areas.length ? (
        <section className="section areas-strip" aria-labelledby="areas-strip-title">
          <h2 id="areas-strip-title" className="areas-strip-title">
            {text(v, 'areas.title') || 'Where we clean'}
          </h2>
          <ul className="area-chips">
            {data.areas.map((a) => (
              <li key={a.name}>{a.name}</li>
            ))}
          </ul>
          <a className="link-arrow" href={href('/areas/')}>
            Service areas
          </a>
        </section>
      ) : null}
      <Faq />
      <ClosingBand />
    </>
  );
}

// ---- Services ---------------------------------------------------------------

function ServiceRow({ service }: { service: Service }) {
  const { data } = useSite();
  const href = useHref();
  const price = priceOf(service, data.business);
  return (
    <li className="service-row">
      <ServiceImage service={service} sizes="(min-width: 64em) 22vw, (min-width: 40em) 40vw, 100vw" className="service-row-image" />
      <div className="service-row-text">
        <h3 className="service-row-name">
          <a href={href(`/services/${service.slug}/`)}>{service.name}</a>
        </h3>
        {service.summary ? <p>{service.summary}</p> : null}
        <p className="service-row-meta">
          {[price, service.priceNote].filter(Boolean).join(' · ')}
        </p>
        <p className="service-row-actions">
          <a className="button button--primary" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Get a quote<span className="visually-hidden"> for {service.name.toLowerCase()}</span>
          </a>
          <a className="link-arrow" href={href(`/services/${service.slug}/`)}>
            What is included<span className="visually-hidden"> in {service.name.toLowerCase()}</span>
          </a>
        </p>
      </div>
    </li>
  );
}

function DoorSection({ id, title, services }: { id: string; title: string; services: Service[] }) {
  if (!services.length) return null;
  return (
    <section className="section door-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-head">
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
      </div>
      <ul className="service-rows">
        {services.map((s) => (
          <ServiceRow key={s.slug} service={s} />
        ))}
      </ul>
    </section>
  );
}

export function ServicesPage() {
  const { data } = useSite();
  const v = data.values;
  const g = servicesByDoor(data.services);
  return (
    <>
      <PageHead eyebrow={text(v, 'brand.descriptor')} title="Cleaning services" intro={text(v, 'home.servicesIntro')}>
        {g.home.length && g.work.length ? (
          <nav className="jump" aria-label="Jump to">
            <a href="#home-services">{text(v, 'threshold.homeLabel') || 'For your home'}</a>
            <a href="#work-services">{text(v, 'threshold.workLabel') || 'For your workplace'}</a>
          </nav>
        ) : null}
      </PageHead>
      {!data.services.length ? <p className="empty section">Services will appear here once they are published.</p> : null}
      <DoorSection id="home-services" title={text(v, 'threshold.homeLabel') || 'For your home'} services={g.home} />
      <DoorSection id="work-services" title={text(v, 'threshold.workLabel') || 'For your workplace'} services={g.work} />
      <DoorSection id="both-services" title="For homes and workplaces" services={g.both} />
      <DoorSection id="other-services" title="Also" services={g.other} />
      <Process />
      <ClosingBand />
    </>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <NotFoundPage />;
  const price = priceOf(service, data.business);
  const { prose, included } = splitDescription(service.description);
  const related = data.projects.filter((p) => p.services.some((s) => s.slug === slug)).slice(0, 3);
  const others = data.services.filter((s) => s.slug !== slug);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/services/')}>Services</a>
          </li>
          <li aria-current="page">{service.name}</li>
        </ol>
      </nav>
      <section className="service-hero" aria-labelledby="service-title">
        <div className="service-hero-text">
          <DoorTag slug={service.slug} />
          <h1 id="service-title" className="page-title">
            {service.name}
          </h1>
          {service.summary ? <p className="page-intro">{service.summary}</p> : null}
          {price || service.priceNote ? (
            <dl className="facts">
              {price ? (
                <div>
                  <dt>Price</dt>
                  <dd>{price}</dd>
                </div>
              ) : null}
              {service.priceNote ? (
                <div>
                  <dt>Quotation</dt>
                  <dd>{service.priceNote}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          <a className="button button--primary button--large" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Get a quote for {service.name.toLowerCase()}
          </a>
        </div>
        <ServiceImage service={service} sizes="(min-width: 64em) 48vw, 100vw" priority className="service-hero-image" />
      </section>
      {prose.length || included.length ? (
        <section className="section service-body" aria-label={`About ${service.name.toLowerCase()}`}>
          <div className="prose">
            {prose.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {included.length ? (
            <div className="included">
              <h2 className="included-title">Included</h2>
              <ul className="checklist">
                {included.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title" className="section-title">
              Spaces like this
            </h2>
          </div>
          <div className="example-grid">
            {related.map((p) => (
              <ExampleCard key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      {others.length ? (
        <section className="section" aria-labelledby="others-title">
          <div className="section-head">
            <h2 id="others-title" className="section-title">
              Other services
            </h2>
          </div>
          <ServiceGrid services={others} />
        </section>
      ) : null}
      <ClosingBand service={service.slug} />
    </>
  );
}

// ---- Examples (the engine's "projects") --------------------------------------

type Filter = 'all' | 'home' | 'work';
const inDoor = (p: ProjectSummary, door: Filter) => door === 'all' || p.services.some((s) => doorOf(s.slug) === door || doorOf(s.slug) === 'both');

export function ProjectsPage() {
  const { data } = useSite();
  const mounted = useMounted();
  const v = data.values;
  const [filter, setFilter] = useState<Filter>('all');
  const shown = data.projects.filter((p) => inDoor(p, filter));
  const both = data.projects.some((p) => inDoor(p, 'home')) && data.projects.some((p) => inDoor(p, 'work'));
  return (
    <>
      <PageHead eyebrow="Examples" title={text(v, 'home.workTitle') || 'Spaces we look after'} intro={text(v, 'home.workIntro')}>
        {data.mode !== 'live' ? <p className="demo-note">Every space here is an example illustrated with stock photographs — not this business's own work or clients.</p> : null}
      </PageHead>
      {mounted && both ? (
        <div className="filters" role="group" aria-label="Show spaces">
          {(['all', 'home', 'work'] as const).map((f) => (
            <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'home' ? 'Homes' : 'Workplaces'}
            </button>
          ))}
        </div>
      ) : null}
      <p className="visually-hidden" role="status">
        {mounted ? `${shown.length} ${shown.length === 1 ? 'space' : 'spaces'} shown` : ''}
      </p>
      {shown.length ? (
        <div className="example-grid example-grid--page">
          {shown.map((p) => (
            <ExampleCard key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" headingLevel={2} />
          ))}
        </div>
      ) : (
        <p className="empty section">Spaces will appear here once they are published.</p>
      )}
      <ClosingBand />
    </>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const project = data.project && data.project.slug === slug ? data.project : null;
  const summary = data.projects.find((p) => p.slug === slug);
  if (!project) return summary ? <LoadingPage /> : <NotFoundPage />;
  const { pairs, others } = imagePairs(project.images);
  const [cover, ...rest] = others;
  const month = monthLabel(project.completedMonth, data.business.locale);
  const more = data.projects.filter((p) => p.slug !== slug).slice(0, 3);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/projects/')}>Spaces</a>
          </li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <PageHead title={project.title} intro={project.summary ?? undefined}>
        {data.mode !== 'live' ? <p className="demo-note">Example — stock photographs, not this business's own work or client.</p> : null}
      </PageHead>
      {cover || rest.length ? (
        <div className={`example-photos${rest.length ? ' example-photos--pair' : ''}`}>
          {cover ? <MediaPicture image={cover} sizes={rest.length ? '(min-width: 64em) 58vw, 100vw' : '(min-width: 90em) 1360px, 100vw'} priority className="example-photo example-photo--main" /> : null}
          {rest.map((img, i) => (
            <MediaPicture key={i} image={img} sizes="(min-width: 64em) 38vw, 100vw" className="example-photo" />
          ))}
        </div>
      ) : null}
      <section className="section example-body" aria-label="About this space">
        <div className="prose">
          {paragraphs(project.story ?? '').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <dl className="facts facts--column">
          {project.place ? (
            <div>
              <dt>Area</dt>
              <dd>{project.place}</dd>
            </div>
          ) : null}
          {month ? (
            <div>
              <dt>When</dt>
              <dd>{month}</dd>
            </div>
          ) : null}
          {project.services.length ? (
            <div>
              <dt>Services</dt>
              <dd>
                <ul className="plain-list">
                  {project.services.map((s) => (
                    <li key={s.slug}>
                      <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      {pairs.length ? (
        <section className="section" aria-labelledby="before-after-title">
          <div className="section-head">
            <h2 id="before-after-title" className="section-title">
              Before and after
            </h2>
          </div>
          {pairs.map((pair, i) => (
            <BeforeAfter key={i} before={pair.before} after={pair.after} sizes="(min-width: 80em) 1200px, 100vw" />
          ))}
        </section>
      ) : null}
      {more.length ? (
        <section className="section" aria-labelledby="more-title">
          <div className="section-head">
            <h2 id="more-title" className="section-title">
              More spaces
            </h2>
          </div>
          <div className="example-grid">
            {more.map((p) => (
              <ExampleCard key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      <ClosingBand service={project.services[0]?.slug} />
    </>
  );
}

// ---- About, areas, contact, privacy -----------------------------------------

export function AboutPage() {
  const { data } = useSite();
  const v = data.values;
  const own = image(v, 'about.image');
  const principles = list<{ title?: string; body?: string }>(v, 'about.principles').filter((p) => (p.title ?? '').trim());
  return (
    <>
      <PageHead eyebrow="About" title={text(v, 'about.title')} intro={text(v, 'about.intro')} />
      <section className="section about-body" aria-label="About us">
        {own ? <MediaPicture image={own} sizes="(min-width: 64em) 46vw, 100vw" className="about-image" /> : <BundledPicture id="soap-and-brush" sizes="(min-width: 64em) 46vw, 100vw" className="about-image" />}
        <div className="prose">
          {paragraphs(text(v, 'about.body')).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      {principles.length ? (
        <section className="section" aria-labelledby="principles-title">
          <div className="section-head">
            <h2 id="principles-title" className="section-title">
              How we work
            </h2>
          </div>
          <ul className="principles">
            {principles.map((p, i) => (
              <li key={i}>
                <h3>{p.title}</h3>
                {p.body ? <p>{p.body}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Covers />
      <ClosingBand />
    </>
  );
}

export function AreasPage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  return (
    <>
      <PageHead eyebrow="Service areas" title={text(v, 'areas.title') || 'Where we clean'} intro={text(v, 'areas.intro')} />
      <section className="section" aria-labelledby="area-list-title">
        <h2 id="area-list-title" className="visually-hidden">
          Areas
        </h2>
        {data.areas.length ? (
          <ul className="area-cards">
            {data.areas.map((a) => (
              <li key={a.name} className="area-card">
                <span className="area-card-name">{a.name}</span>
                {a.postcodePrefixes.length ? (
                  <span className="area-card-codes">
                    <span className="visually-hidden">Postcodes: </span>
                    {a.postcodePrefixes.join(' · ')}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Ask us whether we work in your area.</p>
        )}
        <div className="area-ask">
          <p>
            <strong>Not on the list?</strong> Put your area in the request form — if we cannot help, we say so straight away.
          </p>
          <a className="button button--primary" href={href('/quote/')}>
            Ask anyway
          </a>
        </div>
      </section>
      <ClosingBand />
    </>
  );
}

export function ContactPage() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const hours = text(data.values, 'contact.hours');
  return (
    <>
      <PageHead eyebrow="Contact" title="Get in touch" intro={text(data.values, 'contact.intro')} />
      <section className="section contact-grid" aria-label="Ways to reach us">
        <div className="contact-quote">
          <h2 className="contact-quote-title">Get a quote</h2>
          <p>Home or workplace, the kind of clean and how to reach you — about two minutes. It is not a booking; you decide once you have the quotation.</p>
          <a className="button button--primary button--large" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Get a quote'}
          </a>
        </div>
        <dl className="facts facts--column contact-details">
          {b.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
          {b.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          ) : null}
          {b.messagingUrl ? (
            <div>
              <dt>Message</dt>
              <dd>
                <a href={b.messagingUrl} rel="noopener">
                  Send a message
                </a>
              </dd>
            </div>
          ) : null}
          {b.address ? (
            <div>
              <dt>Address</dt>
              <dd>{b.address}</dd>
            </div>
          ) : null}
          {hours ? (
            <div>
              <dt>Hours</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      <Faq />
    </>
  );
}

export function PrivacyPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow="Privacy" title="Privacy and your request" />
      <section className="section narrow prose" aria-label="Privacy">
        {data.mode !== 'live' ? <p className="demo-note">This is a demonstration website: requests sent here are not sent to anyone, and nothing leaves your browser.</p> : null}
        {paragraphs(text(data.values, 'privacy.body')).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { data } = useSite();
  const href = useHref();
  return (
    <>
      <PageHead eyebrow="404" title="Page not found" intro="The page may have moved, or the address may have a typing mistake." />
      <section className="section narrow" aria-label="Where to go next">
        <ul className="plain-list link-list">
          <li>
            <a className="link-arrow" href={href('/')}>
              Home
            </a>
          </li>
          <li>
            <a className="link-arrow" href={href('/services/')}>
              Services
            </a>
          </li>
          {data.projects.length ? (
            <li>
              <a className="link-arrow" href={href('/projects/')}>
                Spaces we look after
              </a>
            </li>
          ) : null}
          <li>
            <a className="link-arrow" href={href('/quote/')}>
              Get a quote
            </a>
          </li>
          <li>
            <a className="link-arrow" href={href('/contact/')}>
              Contact
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

export function LoadingPage() {
  return (
    <section className="section narrow loading" aria-busy="true">
      <p role="status">Loading…</p>
    </section>
  );
}
