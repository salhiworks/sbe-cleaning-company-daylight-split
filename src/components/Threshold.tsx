// The signature: two doors. A cleaning company works in two different worlds —
// people's homes and other people's workplaces — and a visitor belongs to one
// of them before they read anything else. The top of the home page is split
// into those two doors; each names its services, and each service starts the
// request form with that service already chosen (one tap, no menu).
import type { Service } from '@profitstudio/service-business-engine';
import { useHref, useSite } from '../site/context';
import { image, servicesByDoor, text, type ContentImage } from '../site/model';
import { PHOTOS, type PhotoId } from '../site/photos.generated';
import { MediaPicture } from './Picture';
import { telHref } from './Layout';

/** "Come back to a ~clean, bright~ place." → the words between tildes get the highlight. */
export function Headline({ text: value }: { text: string }) {
  const parts = value.split(/(~[^~]+~)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('~') && part.endsWith('~') && part.length > 2 ? (
          <mark key={i} className="highlight">
            {part.slice(1, -1)}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** A bundled door photo: the 4:3 crop, framed by CSS (object-position) to keep the room's furniture in view. */
function BundledDoor({ id, priority }: { id: PhotoId; priority: boolean }) {
  const { env } = useSite();
  const set = (ext: string) => PHOTOS[id].widths.map((w) => `${env.base}photos/${id}-${w}.${ext} ${w}w`).join(', ');
  const p = PHOTOS[id];
  const sizes = '(min-width: 90em) 720px, (min-width: 48em) 50vw, calc(100vw - 2rem)';
  return (
    <picture className="door-picture">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img src={`${env.base}photos/${id}-960.webp`} alt={p.alt} width={p.width} height={p.height} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
    </picture>
  );
}

function Door({ kind, services, own }: { kind: 'home' | 'work'; services: Service[]; own: ContentImage | null }) {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const label = text(v, kind === 'home' ? 'threshold.homeLabel' : 'threshold.workLabel') || (kind === 'home' ? 'For your home' : 'For your workplace');
  const line = text(v, kind === 'home' ? 'threshold.homeLine' : 'threshold.workLine');
  const id = `door-${kind}-title`;
  return (
    <article className={`door door--${kind}`} aria-labelledby={id}>
      <div className="door-photo">
        {own ? (
          <MediaPicture image={own} sizes="(min-width: 48em) 50vw, 100vw" priority={kind === 'home'} className="door-picture" />
        ) : (
          <BundledDoor id={kind === 'home' ? 'threshold-home' : 'threshold-work'} priority={kind === 'home'} />
        )}
        <span className="door-tag" aria-hidden="true">
          {kind === 'home' ? 'Home' : 'Workplace'}
        </span>
      </div>
      <div className="door-card">
        <h2 id={id} className="door-title">
          {label}
        </h2>
        {line ? <p className="door-line">{line}</p> : null}
        {services.length ? (
          <ul className="door-services" aria-label={`${label}: start a quote`}>
            {services.map((s) => (
              <li key={s.slug}>
                <a href={href(`/quote/?service=${encodeURIComponent(s.slug)}`)}>
                  <span className="door-service-name">{s.name}</span>
                  <span className="door-service-go">
                    Quote<span className="visually-hidden"> for {s.name.toLowerCase()}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

export function Threshold() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const groups = servicesByDoor(data.services);
  const intro = text(v, 'home.intro');
  const phone = data.business.phone;
  const demoPhotos = !image(v, 'threshold.homeImage') || !image(v, 'threshold.workImage');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-head">
        <div className="hero-heading">
          {text(v, 'home.eyebrow') ? <p className="eyebrow">{text(v, 'home.eyebrow')}</p> : null}
          <h1 id="hero-title" className="hero-title">
            <Headline text={text(v, 'home.headline') || data.business.name} />
          </h1>
        </div>
        <div className="hero-side">
          {intro ? <p className="hero-intro">{intro}</p> : null}
          <div className="hero-actions">
            <a className="button button--primary button--large" href={href('/quote/')}>
              {text(v, 'home.primaryCta') || 'Get a quote'}
            </a>
            {phone ? (
              <a className="link-quiet" href={telHref(phone)}>
                or call {phone}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className="doors">
        <Door kind="home" services={[...groups.home, ...groups.both]} own={image(v, 'threshold.homeImage')} />
        <Door kind="work" services={[...groups.work, ...groups.both]} own={image(v, 'threshold.workImage')} />
      </div>
      {demoPhotos ? <p className="hero-caption">Demonstration photographs</p> : null}
    </section>
  );
}
