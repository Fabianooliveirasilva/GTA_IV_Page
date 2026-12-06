/** What must never be in the repository: third-party sources, media files and traces of them. */
export function repoViolations(files: readonly { path: string; content?: string }[]): string[] {
  return files.flatMap(({ path, content }) => {
    const reason = reasonFor(path, content);
    return reason ? [`${path}: ${reason}`] : [];
  });
}

function reasonFor(path: string, content?: string): string | null {
  if (/^(assets-source|public\/media)\//.test(path)) return 'media sources and generated media';
  if (/\.(mp4|webm|mov|mp3|wav|ogg)$/i.test(path)) return 'video and audio are never hosted';
  // Only the placeholder set is ever photographed (tests/visual asserts it).
  if (
    /\.(png|jpe?g|webp|avif|gif|ico|bmp|tiff?)$/i.test(path) &&
    !path.startsWith('tests/visual/')
  ) {
    return 'raster image outside the visual baselines';
  }
  if (path.endsWith('.json') && content?.includes('/media/official/')) {
    return 'stored report made with official artwork';
  }
  return null;
}
