import test from 'node:test';
import assert from 'node:assert/strict';

import { parseBox } from '../dist/client.js';
import { resolveRuntimeConfig } from '../dist/config.js';

test('parseBox accepts normalized coordinates', () => {
  assert.deepEqual(parseBox('0.1,0.2,0.3,0.4'), {
    x: 0.1,
    y: 0.2,
    w: 0.3,
    h: 0.4,
  });
});

test('parseBox rejects invalid input', () => {
  assert.throws(() => parseBox('bad'), /Invalid box/);
});

test('resolveRuntimeConfig prefers explicit overrides', () => {
  const prevKey = process.env.VIDEO_TEXT_REMOVER_API_KEY;
  const prevUrl = process.env.VIDEO_TEXT_REMOVER_BASE_URL;
  process.env.VIDEO_TEXT_REMOVER_API_KEY = 'sk_env';
  process.env.VIDEO_TEXT_REMOVER_BASE_URL = 'https://example.com/';

  try {
    const resolved = resolveRuntimeConfig({
      apiKey: 'sk_override',
      baseUrl: 'https://api.example.com/',
    });
    assert.equal(resolved.apiKey, 'sk_override');
    assert.equal(resolved.baseUrl, 'https://api.example.com');
  } finally {
    if (prevKey === undefined) delete process.env.VIDEO_TEXT_REMOVER_API_KEY;
    else process.env.VIDEO_TEXT_REMOVER_API_KEY = prevKey;
    if (prevUrl === undefined) delete process.env.VIDEO_TEXT_REMOVER_BASE_URL;
    else process.env.VIDEO_TEXT_REMOVER_BASE_URL = prevUrl;
  }
});
