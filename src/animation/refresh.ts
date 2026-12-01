import { ScrollTrigger } from './registerPlugins.ts';

let requested = false;

/** Web fonts change text heights, and with them every scene position: refresh once they load. */
export function refreshWhenFontsReady(): void {
  if (requested) return;
  requested = true;
  void document.fonts?.ready.then(() => {
    ScrollTrigger.refresh();
    if (import.meta.env.DEV) console.info(`[scroll] ${ScrollTrigger.getAll().length} triggers`);
  });
}
