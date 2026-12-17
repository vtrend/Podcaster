import { expect, test } from 'vitest';
import { toSafeHtml } from './toSafeHtml';

test('keeps the text formatting', () => {
  const html = '<p>With <strong>Jeff</strong> &amp; <em>Nels</em></p><ul><li>One</li></ul>';

  expect(toSafeHtml(html)).toBe(html);
});

test('opens the links in another tab', () => {
  expect(toSafeHtml('<a href="https://example.com" target="_self">Sponsor</a>')).toBe(
    '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Sponsor</a>',
  );
});

test.each([
  ['scripts', 'Hi<script>alert(1)</script>', 'Hi'],
  ['event handlers', '<p onclick="alert(1)">Hi</p>', '<p>Hi</p>'],
  ['images', '<img src="x" onerror="alert(1)">Hi', 'Hi'],
  ['frames', '<iframe src="https://example.com"></iframe>Hi', 'Hi'],
  ['styles', '<p style="position:fixed">Hi</p><style>p{}</style>', '<p>Hi</p>'],
])('removes %s', (_, html, expected) => {
  expect(toSafeHtml(html)).toBe(expected);
});

test.each(['javascript:alert(1)', 'JaVa\tScript:alert(1)', 'data:text/html,x', '//example.com'])(
  'removes the address of dangerous links: %s',
  (href) => {
    expect(toSafeHtml(`<a href="${href}">Hi</a>`)).not.toContain('href');
  },
);

test('keeps the line breaks of plain text', () => {
  expect(toSafeHtml('One\nTwo\r\nThree')).toBe('One<br />Two<br />Three');
});

test('does not take a lower than sign for a tag', () => {
  expect(toSafeHtml('1 < 2\n3')).toBe('1 &lt; 2<br />3');
});
