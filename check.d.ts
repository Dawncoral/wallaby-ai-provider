export interface TokenBudget {
  /** Total input count, including tools, history and any reserved space. */
  inputTokens: number;
  /** Requested output length, in tokens. */
  outputTokens: number;
  /** Shared input and output window, in tokens. */
  contextWindow: number;
  /** Model limit for one response, in tokens. */
  maxOutputTokens: number;
}

export interface TokenBudgetResult {
  fits: boolean;
  /** The smaller of the remaining window and the output cap. */
  availableOutputTokens: number;
  /** Available minus requested output. Zero means an exact fit. */
  margin: number;
  /** Which limit sets the available output length, even when the request fits. */
  limitedBy: 'context' | 'output' | 'both';
}

/** Check a shared token budget locally, without a model request. */
export declare function checkTokenBudget(budget: TokenBudget): TokenBudgetResult;
