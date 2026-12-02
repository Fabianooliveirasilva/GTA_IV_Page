/**
 * Verified 2026-12-02: the only YouTube link on rockstargames.com/VI, uploaded by Rockstar Games
 * (confirmed through YouTube's oEmbed). The video's length is not shown: no verified source has it.
 */
export const TRAILER = {
  id: 'tJbzMqJGH4k',
  title: 'Grand Theft Auto VI: An Extended Look',
} as const;

/** Privacy-enhanced embed; only ever requested after the visitor has asked to play. */
export function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}
