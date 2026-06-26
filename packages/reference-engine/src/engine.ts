import path from "node:path";
import { adaptProviderContext } from "./adapter.js";
import { compileContext } from "./compiler.js";
import { collectKnowledge } from "./collector.js";
import { detectDelta, readCachedProviderContext, writeDelta, writeProviderContext } from "./cache.js";
import { normalizeKnowledgeUnits } from "./normalizer.js";
import { optimizeKnowledgeUnits } from "./optimizer.js";
import { resolveKnowledgeUnits } from "./resolver.js";
import type {
  BrainEngine,
  BrainEngineInput,
  CompiledContext,
  EngineResult,
  KnowledgeUnit,
  OptimizeResult,
  ProviderContext,
  ResolveResult,
  StageInput
} from "./types.js";
import { PROVIDERS, normalizeProvider } from "./util.js";

type NormalizedEngineInput = Omit<BrainEngineInput, "provider"> & { provider: StageInput["provider"] };

export function createBrainEngine(): BrainEngine {
  return new ReferenceBrainEngine();
}

class ReferenceBrainEngine implements BrainEngine {
  async run(input: BrainEngineInput): Promise<EngineResult> {
    const normalizedInput = normalizeInput(input);
    const inputWarnings = providerWarnings(input.provider);
    const collected = await this.collect(normalizedInput);
    const normalized = await this.normalize({ ...normalizedInput, knowledgeUnits: collected });
    const resolved = await this.resolve({ ...normalizedInput, knowledgeUnits: normalized });
    const optimized = await this.optimize({
      ...normalizedInput,
      knowledgeUnits: resolved.units,
      warnings: [...inputWarnings, ...resolved.warnings],
      collectedUnitCount: collected.length,
      normalizedUnitCount: normalized.length
    });
    const compiled = await this.compile({
      ...normalizedInput,
      knowledgeUnits: optimized.units,
      metrics: optimized.metrics,
      warnings: optimized.warnings
    });

    const useCache = normalizedInput.options?.useCache !== false;
    const cached = useCache ? await readCachedProviderContext(normalizedInput.projectRoot, compiled.id, normalizedInput.provider) : null;
    const providerContext = cached ?? (await this.adapt({ ...normalizedInput, compiledContext: compiled }));
    const delta = await detectDelta(normalizedInput.projectRoot, compiled.id);
    const warnings = Array.from(new Set(optimized.warnings)).sort();
    const metrics = {
      ...optimized.metrics,
      contextId: compiled.id,
      computedAt: compiled.createdAt
    };
    const finalProviderContext: ProviderContext = {
      ...providerContext
    };
    const outputPath = await writeProviderContext(normalizedInput.projectRoot, finalProviderContext);
    await writeDelta(normalizedInput.projectRoot, compiled.id);

    return {
      projectId: normalizedInput.projectRoot,
      provider: normalizedInput.provider,
      providerContext: finalProviderContext,
      compiledContext: {
        ...compiled,
        metrics
      },
      metrics,
      warnings,
      cacheHit: Boolean(cached),
      delta,
      outputPath,
      collectedUnitCount: collected.length,
      normalizedUnitCount: normalized.length,
      resolvedUnitCount: resolved.units.length
    };
  }

  async collect(input: BrainEngineInput): Promise<Partial<KnowledgeUnit>[]> {
    return collectKnowledge(normalizeInput(input));
  }

  async normalize(input: BrainEngineInput & { knowledgeUnits: Partial<KnowledgeUnit>[] }): Promise<KnowledgeUnit[]> {
    return normalizeKnowledgeUnits(input.knowledgeUnits);
  }

  async resolve(input: StageInput & { knowledgeUnits: KnowledgeUnit[] }): Promise<ResolveResult> {
    return resolveKnowledgeUnits(input.knowledgeUnits);
  }

  async optimize(
    input: StageInput & { knowledgeUnits: KnowledgeUnit[]; warnings?: string[]; collectedUnitCount?: number; normalizedUnitCount?: number }
  ): Promise<OptimizeResult> {
    return optimizeKnowledgeUnits({
      units: input.knowledgeUnits,
      provider: input.provider,
      options: input.options,
      warnings: input.warnings,
      collectedUnitCount: input.collectedUnitCount ?? input.knowledgeUnits.length,
      normalizedUnitCount: input.normalizedUnitCount ?? input.knowledgeUnits.length
    });
  }

  async compile(input: StageInput & { knowledgeUnits: KnowledgeUnit[]; metrics: OptimizeResult["metrics"]; warnings?: string[] }): Promise<CompiledContext> {
    return compileContext({
      task: input.task,
      projectRoot: input.projectRoot,
      units: input.knowledgeUnits,
      metrics: input.metrics,
      warnings: input.warnings
    });
  }

  async adapt(input: StageInput & { compiledContext: CompiledContext }): Promise<ProviderContext> {
    return adaptProviderContext({
      provider: input.provider,
      compiledContext: input.compiledContext
    });
  }
}

function normalizeInput(input: BrainEngineInput): NormalizedEngineInput {
  return {
    ...input,
    projectRoot: path.resolve(input.projectRoot),
    provider: normalizeProvider(input.provider),
    options: input.options ?? {}
  };
}

function providerWarnings(provider: string): string[] {
  return PROVIDERS.includes(provider as (typeof PROVIDERS)[number]) ? [] : [`Unsupported provider '${provider}' normalized to 'generic'.`];
}
