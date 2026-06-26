import type { CompiledContext, ProviderContext, ProviderName } from "./types.js";
import { normalizeProvider, stableHash } from "./util.js";

export function adaptProviderContext(input: { provider: ProviderName; compiledContext: CompiledContext }): ProviderContext {
  const provider = normalizeProvider(input.provider);
  const content = [
    `Provider: ${provider}`,
    `Purpose: ${input.compiledContext.purpose}`,
    "",
    input.compiledContext.content
  ].join("\n");
  const withoutHash = {
    contextId: input.compiledContext.id,
    provider,
    content,
    unitIds: input.compiledContext.unitIds,
    createdAt: input.compiledContext.createdAt
  };
  return {
    id: stableHash(withoutHash),
    ...withoutHash,
  };
}
