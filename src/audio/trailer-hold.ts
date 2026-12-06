/** The trailer player tells the page when its dialog opens or closes; the sound steps aside. */
const EVENT = 'vc:trailer';

export function announceTrailer(open: boolean): void {
  window.dispatchEvent(new CustomEvent<boolean>(EVENT, { detail: open }));
}

export function onTrailer(listener: (open: boolean) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<boolean>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
