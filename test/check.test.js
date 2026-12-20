import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { checkTokenBudget } from 'wallaby-ai-provider/check';

test('the local check, registration and key management have distinct destinations', () => {
  const text = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const source = 'utm_source=npm&utm_medium=readme&utm_campaign=wallaby-ai-provider';
  assert.ok(text.includes('](https://wallabytoken.com?' + source + ')'));
  assert.ok(text.includes('](https://api.wallabytoken.com/register?' + source + ')'));
  assert.ok(text.includes('](https://api.wallabytoken.com/keys)'));
  assert.equal(text.includes('api.wallabytoken.com/keys?'), false);
});

const request = Object.freeze({
  inputTokens: 1_024,
  outputTokens: 131_073,
  contextWindow: 1_048_576,
  maxOutputTokens: 131_072,
});

test('the output cap can bind even when the context has room', () => {
  const first = checkTokenBudget(request);
  assert.deepEqual(first, {
    fits: false, availableOutputTokens: 131_072, margin: -1, limitedBy: 'output',
  });
  assert.deepEqual(checkTokenBudget({ ...request, inputTokens: 0 }), first);
  const retry = checkTokenBudget({ ...request, outputTokens: first.availableOutputTokens });
  assert.deepEqual(retry, { ...first, fits: true, margin: 0 });
});

test('one less input token can release the last token in the window', () => {
  const tight = { ...request, inputTokens: 917_505, outputTokens: 131_072 };
  assert.deepEqual(checkTokenBudget(tight), {
    fits: false, availableOutputTokens: 131_071, margin: -1, limitedBy: 'context',
  });
  assert.deepEqual(checkTokenBudget({ ...tight, inputTokens: 917_504 }), {
    fits: true, availableOutputTokens: 131_072, margin: 0, limitedBy: 'both',
  });
});

test('a full window leaves no room for a positive output', () => {
  assert.deepEqual(checkTokenBudget({ ...request, inputTokens: request.contextWindow }), {
    fits: false, availableOutputTokens: 0, margin: -131_073, limitedBy: 'context',
  });
});

test('integer limits stay exact when adding input and output would overflow', () => {
  const max = Number.MAX_SAFE_INTEGER;
  const values = [0, 1, 2, 3, max - 2, max - 1, max];
  const positive = values.slice(1);
  for (const contextWindow of positive) {
    for (const inputTokens of values.filter(n => n <= contextWindow)) {
      for (const maxOutputTokens of positive) {
        for (const outputTokens of positive) {
          const result = checkTokenBudget({ contextWindow, inputTokens, maxOutputTokens, outputTokens });
          const total = BigInt(inputTokens) + BigInt(outputTokens);
          assert.equal(result.fits, total <= BigInt(contextWindow) && outputTokens <= maxOutputTokens);
          assert.equal(result.margin, Math.min(Number(BigInt(contextWindow) - total),
                                               maxOutputTokens - outputTokens));
          assert.equal(result.availableOutputTokens, outputTokens + result.margin);
        }
      }
    }
  }
});

test('reject missing or nonnumeric counts without coercion', () => {
  for (const key of Object.keys(request)) {
    for (const value of [undefined, null, true, '1', 1n, {}, [1]]) {
      assert.throws(() => checkTokenBudget({ ...request, [key]: value }), TypeError);
    }
  }
  assert.throws(() => checkTokenBudget(), TypeError);
});

test('reject invalid counts and input outside the window', () => {
  for (const key of Object.keys(request)) {
    const values = [NaN, Infinity, -Infinity, -1, 1.5, Number.MAX_SAFE_INTEGER + 1];
    if (key !== 'inputTokens') values.push(0);
    for (const value of values) {
      assert.throws(() => checkTokenBudget({ ...request, [key]: value }), RangeError);
    }
  }
  assert.throws(() => checkTokenBudget({ ...request, inputTokens: request.contextWindow + 1 }),
                /inputTokens exceeds contextWindow/);
});
