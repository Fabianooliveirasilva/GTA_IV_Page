import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { fontPreload } from './scripts/fonts/preload-plugin.ts';
import { previewHeaders } from './scripts/headers/preview-plugin.ts';
import { heroPreload } from './scripts/media/preload-plugin.ts';
import { pruneForeignMedia } from './scripts/media/vite-plugin.ts';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    heroPreload(),
    fontPreload(),
    pruneForeignMedia(),
    previewHeaders(),
  ],
  // The host serves one origin with no CORS negotiation. Preview's default adds `Vary: Origin`, which
  // makes WebKit drop the font preloads and download each font twice.
  preview: { cors: false },
  test: {
    environment: 'jsdom',
    include: ['tests/{unit,integration}/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    maxWorkers: 2,
    coverage: {
      provider: 'v8',
      include: [
        'src/utils/**',
        'src/config/**',
        'src/animation/**',
        'src/hooks/**',
        'src/audio/**',
        'scripts/media/**',
      ],
      exclude: ['src/config/media.generated.ts', 'src/config/media.types.ts'],
      thresholds: { lines: 90 },
    },
  },
});
