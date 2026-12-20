# wallaby-ai-provider

[![npm version](https://img.shields.io/npm/v/wallaby-ai-provider)](https://www.npmjs.com/package/wallaby-ai-provider) [![npm downloads](https://img.shields.io/npm/dm/wallaby-ai-provider)](https://www.npmjs.com/package/wallaby-ai-provider) [![license](https://img.shields.io/npm/l/wallaby-ai-provider)](https://github.com/Dawncoral/wallaby-ai-provider/blob/main/LICENSE)

Use [Wallaby](https://wallabytoken.com?utm_source=npm&utm_medium=readme&utm_campaign=wallaby-ai-provider) with the [Vercel AI SDK](https://ai-sdk.dev) to run Kimi K3 models. You can check your token budget locally before you make a request.

## Install

```bash
npm install wallaby-ai-provider ai
```

## Check your token budget

No API key needed. With 1,024 input tokens, a request for 131,073 output tokens fits the context window in this example but exceeds the output limit by one token.

This example uses `wallaby-ai-provider@0.2.0`. Save it as `check.mjs` and run `node check.mjs`.

```js
import { checkTokenBudget } from 'wallaby-ai-provider/check';

const request = {
  inputTokens: 1_024,
  outputTokens: 131_073,
  contextWindow: 1_048_576,
  maxOutputTokens: 131_072,
};

const first = checkTokenBudget(request);
console.log(first.margin, first.limitedBy); // -1 output

if (!first.fits && first.availableOutputTokens > 0) {
  const retry = checkTokenBudget({
    ...request,
    outputTokens: first.availableOutputTokens,
  });
  console.log(retry.fits, retry.margin); // true 0
}
```

Shortening the prompt won't help here. Reduce `outputTokens` to 131,072. A margin of zero means the request fits exactly.

Now set `inputTokens` to `917_505` and `outputTokens` to `131_072`. The first line changes to `-1 context`. Removing one input token would make the request fit. If both limits leave the same room, `limitedBy` is `'both'`.

Use the [model limits](https://wallabytoken.com/pricing.json) for your deployment. Include tool results, conversation history and any reserved space in `inputTokens`. The checker uses your token counts. It sends no requests and reads no environment variables.

Pass safe integers. `inputTokens` can range from zero through `contextWindow`. All other counts must be positive. A missing or nonnumeric count throws a `TypeError`. An invalid number throws a `RangeError`. If `availableOutputTokens` is zero, shorten the input before trying again.

## Make a model request

The provider imports `@ai-sdk/openai-compatible`. Check the Node.js version your installed SDK dependencies require. The local `/check` module has no imports.

If you need an account, [register with Wallaby](https://api.wallabytoken.com/register?utm_source=npm&utm_medium=readme&utm_campaign=wallaby-ai-provider). [Create an API key in the console](https://api.wallabytoken.com/keys) and set it before importing the provider.

```bash
export WALLABY_API_KEY=sk-...
```

```ts
import { generateText } from 'ai';
import { wallaby } from 'wallaby-ai-provider';

const { text } = await generateText({
  model: wallaby('kimi-k3'),
  prompt: 'Hello, world',
});
```

## Custom instance

```ts
import { createWallaby } from 'wallaby-ai-provider';

const myWallaby = createWallaby({
  apiKey: 'sk-...', // defaults to process.env.WALLABY_API_KEY
  // baseURL: 'https://api.wallabytoken.com/v1',
});

const model = myWallaby('kimi-k3');
```

## Models

K3.1 Pro and K3 share the same context and output limits, but their prices differ, so check the table before choosing.

| Model | Context | Max output | Pricing (per 1M tokens) |
|---|---|---|---|
| `kimi-k3.1-pro` | 1,048,576 | 131,072 | $1.80 in / $9.00 out / $0.18 cache hit |
| `kimi-k3` | 1,048,576 | 131,072 | $2.55 in / $12.75 out / $0.255 cache hit |

## License

MIT — WALLABY DATA PTY LTD
