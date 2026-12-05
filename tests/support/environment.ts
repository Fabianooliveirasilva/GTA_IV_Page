/** jsdom lacks matchMedia, IntersectionObserver and scrolling; these controllable fakes fill in. */
import { act } from '@testing-library/react';

export const media = { reducedMotion: false, desktop: true, short: false };
const listeners = new Set<() => void>();

function matches(query: string): boolean {
  if (query.includes('prefers-reduced-motion: reduce')) return media.reducedMotion;
  if (media.reducedMotion && query.includes('no-preference')) return false;
  if (query.includes('max-height: 34rem')) return media.short;
  if (query.includes('min-width: 1024px')) return media.desktop;
  if (query.includes('max-width: 1023.98px')) return !media.desktop;
  return false;
}

export function setMedia(next: Partial<typeof media>): void {
  act(() => {
    Object.assign(media, next);
    listeners.forEach((listener) => listener());
  });
}

const observers = new Set<FakeIntersectionObserver>();

class FakeIntersectionObserver {
  readonly targets = new Set<Element>();
  constructor(
    readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    observers.add(this);
  }
  observe(target: Element) {
    this.targets.add(target);
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    observers.delete(this);
  }
  takeRecords() {
    return [];
  }
}

/** Reports the element with this id as crossing the observed area. */
export function intersect(id: string): void {
  act(() => {
    observers.forEach((observer) => {
      const target = [...observer.targets].find(
        (element) => element.id === id || element.querySelector(`:scope > #${id}`),
      );
      if (!target) return;
      observer.callback(
        [{ target, isIntersecting: true } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver,
      );
    });
  });
}

/** Scrolls an observed element into range, and returns the margin it was watched with. */
export function approach(element: Element): string | undefined {
  let margin: string | undefined;
  act(() => {
    observers.forEach((observer) => {
      if (!observer.targets.has(element)) return;
      margin = observer.options?.rootMargin;
      observer.callback(
        [{ target: element, isIntersecting: true } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver,
      );
    });
  });
  return margin;
}

export function installEnvironment(): void {
  window.matchMedia = (query: string) => {
    const subscribed = new Map<unknown, () => void>();
    const list = {
      media: query,
      onchange: null,
      get matches() {
        return matches(query);
      },
      addEventListener(_type: string, listener: (event: unknown) => void) {
        const notify = () => listener(list);
        subscribed.set(listener, notify);
        listeners.add(notify);
      },
      removeEventListener(_type: string, listener: unknown) {
        listeners.delete(subscribed.get(listener)!);
      },
      addListener(listener: (event: unknown) => void) {
        list.addEventListener('change', listener);
      },
      removeListener(listener: unknown) {
        list.removeEventListener('change', listener);
      },
      dispatchEvent: () => true,
    };
    return list;
  };
  window.IntersectionObserver = FakeIntersectionObserver as unknown as typeof IntersectionObserver;
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  // jsdom has no modal dialogs: open and close them, and announce the close like a browser does.
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}

export function resetEnvironment(): void {
  Object.assign(media, { reducedMotion: false, desktop: true, short: false });
  window.localStorage.clear();
  delete document.documentElement.dataset['motion'];
}
