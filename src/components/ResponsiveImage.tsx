import { useCallback } from 'react';
import { MEDIA } from '../config/media.generated.ts';
import type { MediaKey } from '../config/media.types.ts';

const MOBILE = '(max-width: 767px)';

interface ResponsiveImageProps {
  media: MediaKey;
  sizes: string;
  /** The largest contentful paint: loaded eagerly at high priority. */
  priority?: boolean;
  /** Purely atmospheric layers are hidden from assistive technology. */
  decorative?: boolean;
  className?: string;
}

export function ResponsiveImage({
  media,
  sizes,
  priority = false,
  decorative = false,
  className,
}: ResponsiveImageProps) {
  const entry = MEDIA[media];
  const { mobile } = entry;

  // The image gets its own sources only once it is inside <picture>. Set while it is still detached,
  // Safari starts on them at once and downloads the JPEG fallback beside the AVIF.
  const attach = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image) return;
      image.srcset = entry.sources.jpg;
      image.src = entry.src;
    },
    [entry],
  );

  return (
    <picture className={className}>
      {mobile &&
        (['avif', 'webp', 'jpg'] as const).map((format) => (
          <source
            key={format}
            media={MOBILE}
            type={`image/${format === 'jpg' ? 'jpeg' : format}`}
            srcSet={mobile.sources[format]}
            sizes={sizes}
            width={mobile.w}
            height={mobile.h}
          />
        ))}
      <source type="image/avif" srcSet={entry.sources.avif} sizes={sizes} />
      <source type="image/webp" srcSet={entry.sources.webp} sizes={sizes} />
      <img
        ref={attach}
        // Priority hints must be set before the source, or the browser has already queued it.
        fetchPriority={priority ? 'high' : 'auto'}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        sizes={sizes}
        width={entry.w}
        height={entry.h}
        alt={decorative ? '' : entry.alt}
        style={{ backgroundImage: `url("${entry.lqip}")`, backgroundSize: 'cover' }}
      />
    </picture>
  );
}
