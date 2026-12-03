import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { forLocalPreview, headersFor, parseHeaders } from './lib.ts';

/** `vite preview` serves the built `_headers`, so every browser test runs under the real policy. */
export function previewHeaders(): Plugin {
  return {
    name: 'preview-headers',
    configurePreviewServer(server) {
      const { root, build } = server.config;
      const rules = parseHeaders(readFileSync(resolve(root, build.outDir, '_headers'), 'utf8'));
      server.middlewares.use((request, response, next) => {
        const headers = Object.entries(forLocalPreview(headersFor(rules, request.url ?? '/')));
        // The static file handler sets its own Cache-Control later, so apply ours last.
        const writeHead = response.writeHead.bind(response);
        response.writeHead = ((...args: Parameters<typeof writeHead>) => {
          for (const [name, value] of headers) response.setHeader(name, value);
          return writeHead(...args);
        }) as typeof response.writeHead;
        for (const [name, value] of headers) response.setHeader(name, value);
        next();
      });
    },
  };
}
