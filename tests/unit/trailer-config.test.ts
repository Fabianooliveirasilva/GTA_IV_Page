import { describe, expect, it } from 'vitest';
import { embedUrl, TRAILER } from '../../src/config/trailer.ts';

describe('trailer', () => {
  it('embeds the verified video through youtube-nocookie, autoplaying only after a click', () => {
    expect(embedUrl(TRAILER.id)).toBe(
      'https://www.youtube-nocookie.com/embed/tJbzMqJGH4k?autoplay=1&rel=0',
    );
  });

  it('is an official video id with its real title', () => {
    expect(TRAILER.id).toMatch(/^[\w-]{11}$/);
    expect(TRAILER.title).toBe('Grand Theft Auto VI: An Extended Look');
  });
});
