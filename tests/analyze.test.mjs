import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../api/analyze.mjs';

const originalFetch = globalThis.fetch;
const originalKey = process.env.GROQ_API_KEY;
const originalModel = process.env.GROQ_MODEL;
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.GROQ_MODEL;
  else process.env.GROQ_MODEL = originalModel;
});

const request = body => new Request('https://example.test/api/analyze', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
});
const valid = { type: 'headline', input: 'A news headline' };
const report = {
  credibilityScore: 75, verdict: 'Uncertain', explanation: 'Check sources.',
  redFlagKeywords: [], sourceReliability: 'Unknown', sourceReliabilityReason: 'No evidence.',
  biasIndicators: [], recommendedAction: 'Verify independently.'
};

test('rejects unsupported types, empty text, oversized text and invalid URLs without calling Groq', async () => {
  globalThis.fetch = () => assert.fail('Upstream should not be called');
  for (const body of [{ type: 'other', input: 'hello' }, { type: 'headline', input: '' },
    { type: 'article', input: 'a'.repeat(12001) }, { type: 'url', input: 'file:///etc/passwd' }]) {
    const result = await POST(request(body));
    assert.equal(result.status, 400);
  }
});

test('reports missing configuration without exposing a key', async () => {
  delete process.env.GROQ_API_KEY;
  const res = await POST(request(valid));
  assert.equal(res.status, 503);
});

test('uses only the server credential and fixed system instructions, returns validated JSON', async () => {
  process.env.GROQ_API_KEY = 'mock-key';
  delete process.env.GROQ_MODEL;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(options.headers.Authorization, 'Bearer mock-key');
    const sent = JSON.parse(options.body);
    assert.equal(sent.model, 'openai/gpt-oss-20b');
    assert.equal(sent.messages[0].role, 'system');
    assert.deepEqual(JSON.parse(sent.messages[1].content), valid);
    return Response.json({ choices: [{ message: { content: JSON.stringify(report) } }] });
  };
  const res = await POST(request({ ...valid, model: 'attacker-model', apiKey: 'attacker-key' }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), report);
});

test('does not leak provider errors and rejects malformed model output', async () => {
  process.env.GROQ_API_KEY = 'mock-key';
  globalThis.fetch = async () => Response.json({ error: 'private provider details' }, { status: 401 });
  const failed = await POST(request(valid));
  assert.equal(failed.status, 502);
  assert.doesNotMatch(await failed.text(), /private provider details|mock-key/);
  globalThis.fetch = async () => Response.json({ choices: [{ message: { content: '{}' } }] });
  assert.equal((await POST(request(valid))).status, 502);
});

test('handles provider rate limits', async () => {
  process.env.GROQ_API_KEY = 'mock-key';
  globalThis.fetch = async () => Response.json({}, { status: 429 });
  assert.equal((await POST(request(valid))).status, 429);
});
