import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InitialScroll } from '../../src/components/InitialScroll.tsx';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('InitialScroll', () => {
  it('keeps working when the browser refuses a history write', () => {
    vi.useFakeTimers();
    // Safari throws after about a hundred writes in thirty seconds.
    const write = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {
      throw new DOMException('Too many calls', 'SecurityError');
    });
    render(<InitialScroll />);

    window.dispatchEvent(new Event('scroll'));
    expect(() => vi.advanceTimersByTime(150)).not.toThrow();
    expect(write).toHaveBeenCalledTimes(1);
  });
});
