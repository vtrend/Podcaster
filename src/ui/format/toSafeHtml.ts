import sanitizeHtml from 'sanitize-html';

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ['p', 'br', 'a', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'blockquote'],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  transformTags: {
    // Keeps the application, and the audio that may be playing, open.
    a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }),
  },
};

const HAS_TAGS = /<[a-z][^>]*>/i;

/** Text formatting of a description written by third parties, without anything that can run. */
export function toSafeHtml(description: string): string {
  const html = HAS_TAGS.test(description) ? description : description.replace(/\r?\n/g, '<br>');
  return sanitizeHtml(html, OPTIONS);
}
