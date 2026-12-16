import { appleResponse, isAppleUrl } from './appleFixtures.ts';

// Loaded with `node --import` before the server: Playwright cannot intercept its requests.
const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  return URL.canParse(url) && isAppleUrl(url)
    ? Response.json(appleResponse(url))
    : originalFetch(input, init);
};
