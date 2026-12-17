/** Any server-side Apple request violates the client cache ownership contract. */
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (URL.canParse(url) && new URL(url).hostname === 'itunes.apple.com') {
    throw new Error('Podcast data must be loaded in the browser, never during SSR');
  }
  return originalFetch(input, init);
};
