import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom does not implement it and the router calls it after each navigation.
window.scrollTo = () => {};

afterEach(cleanup);
