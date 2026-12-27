import { describe, expect, it } from 'vitest';
import { escapeHtml } from '../sanitize';

describe('escapeHtml', () => {
  it('escapes HTML special characters to prevent XSS', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    expect(escapeHtml("O'Brien & Sons")).toBe('O&#39;Brien &amp; Sons');
  });

  it('handles null, undefined, and numbers safely', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(42)).toBe('42');
  });

  it('leaves plain safe strings unchanged', () => {
    expect(escapeHtml('INV-2026-0001')).toBe('INV-2026-0001');
  });
});
