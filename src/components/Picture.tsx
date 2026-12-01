import type { CSSProperties } from 'react';
import { PHOTOS, type PhotoId } from '../site/photos.generated';
import { useSite } from '../site/context';

interface PictureProps {
  sizes: string;
  /** The first, largest image of the page: load it at once, at high priority. */
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Override the photo's own alternative text ('' for a decorative image). */
  alt?: string;
}

const srcSet = (id: string, widths: readonly number[], ext: string, base: string) => widths.map((w) => `${base}photos/${id}-${w}.${ext} ${w}w`).join(', ');

/** A photograph bundled with the starter (public/photos): AVIF and WebP at several widths. */
export function BundledPicture({ id, sizes, priority, className, style, alt }: PictureProps & { id: PhotoId }) {
  const { env } = useSite();
  const photo = PHOTOS[id];
  const mid = photo.widths[Math.min(1, photo.widths.length - 1)]!;
  return (
    <picture className={className} style={style}>
      <source type="image/avif" srcSet={srcSet(id, photo.widths, 'avif', env.base)} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(id, photo.widths, 'webp', env.base)} sizes={sizes} />
      <img
        src={`${env.base}photos/${id}-${mid}.webp`}
        alt={alt ?? photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
      />
    </picture>
  );
}

const BUNDLED = /\/photos\/([a-z0-9-]+)-\d+\.(?:webp|avif)$/;

/** The bundled photo an address points at (the demo's images), or null. */
export function bundledId(url: string | null): PhotoId | null {
  const id = url ? BUNDLED.exec(url)?.[1] : undefined;
  return id && id in PHOTOS ? (id as PhotoId) : null;
}

/**
 * An image the owner uploaded (or a demo image). Uploads are stored in several
 * widths (engine alpha.7): `srcset` and `sizes` let a phone load a small one.
 * An image uploaded before that has one address. Demo images that are bundled
 * photos get the full set of sizes.
 */
export function MediaPicture({ image, sizes, priority, className, style, alt }: PictureProps & { image: { path: string; alt?: string; width?: number | null; height?: number | null } }) {
  const { env } = useSite();
  const url = env.mediaUrl(image.path);
  const bundled = bundledId(url);
  if (bundled) return <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} style={style} alt={alt ?? image.alt} />;
  if (!url) return null;
  const srcSet = env.mediaSrcset(image.path);
  return (
    <picture className={className} style={style}>
      <img
        src={url}
        srcSet={srcSet ?? undefined}
        sizes={srcSet ? sizes : undefined}
        alt={alt ?? image.alt ?? ''}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
      />
    </picture>
  );
}
