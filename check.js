function count(name, value, minimum) {
  if (typeof value !== 'number') {
    throw new TypeError(`${name} must be a number`);
  }
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new RangeError(`${name} must be a safe integer of at least ${minimum}`);
  }
}

/**
 * Compare a requested output length with the remaining context and the
 * separate output cap. Use the full input count, including tools and history.
 */
export function checkTokenBudget({ inputTokens, outputTokens, contextWindow, maxOutputTokens }) {
  count('inputTokens', inputTokens, 0);
  count('outputTokens', outputTokens, 1);
  count('contextWindow', contextWindow, 1);
  count('maxOutputTokens', maxOutputTokens, 1);
  if (inputTokens > contextWindow) {
    throw new RangeError('inputTokens exceeds contextWindow');
  }

  // Subtract first. Adding two safe counts can exceed Number.MAX_SAFE_INTEGER.
  const room = contextWindow - inputTokens;
  const availableOutputTokens = Math.min(room, maxOutputTokens);
  const margin = availableOutputTokens - outputTokens;
  const limitedBy = room === maxOutputTokens ? 'both'
    : room < maxOutputTokens ? 'context' : 'output';
  return { fits: margin >= 0, availableOutputTokens, margin, limitedBy };
}
