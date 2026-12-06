import { useCallback, useEffect, useState } from 'react';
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
  /**
   * Ask for nothing until the image is 1.5 screens away. The browser's own lazy loading reaches
   * several screens ahead, which put a distant scene in the first screen's transfer budget.
   */
  defer?: boolean;
}

export function ResponsiveImage({
  media,
  sizes,
  priority = false,
  decorative = false,
  className,
  defer = false,
}: ResponsiveImageProps) {
  const entry = MEDIA[media];
  const { mobile } = entry;
  const [near, setNear] = useState(() => !defer || typeof IntersectionObserver === 'undefined');
  const [element, setElement] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (near || !element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((item) => item.isIntersecting)) setNear(true);
      },
      { rootMargin: `${window.innerHeight * 1.5}px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near, element]);

  // The image gets its own sources only once it is inside <picture>. Set while it is still detached,
  // Safari starts on them at once and downloads the JPEG fallback beside the AVIF.
  const attach = useCallback(
    (image: HTMLImageElement | null) => {
      setElement(image);
      if (!image || !near) return;
      image.srcset = entry.sources.jpg;
      image.src = entry.src;
    },
    [entry, near],
  );

  return (
    <picture className={className}>
      {near &&
        mobile &&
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
      {near && (
        <>
          <source type="image/avif" srcSet={entry.sources.avif} sizes={sizes} />
          <source type="image/webp" srcSet={entry.sources.webp} sizes={sizes} />
        </>
      )}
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
