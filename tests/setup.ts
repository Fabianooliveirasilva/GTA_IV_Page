import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { installEnvironment, resetEnvironment } from './support/environment.ts';

if (typeof window !== 'undefined') installEnvironment();

afterEach(() => {
  cleanup();
  if (typeof window !== 'undefined') resetEnvironment();
});
