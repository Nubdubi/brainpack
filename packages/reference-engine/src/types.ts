export type KnowledgeUnitType =
  | "architecture"
  | "coding_rule"
  | "business_rule"
  | "decision"
  | "memory"
  | "workflow"
  | "capability"
  | "provider"
  | "dependency"
  | "security"
  | "testing"
  | "prompt"
  | "context"
  | "intent"
  | "tool"
  | "plugin";

export type ProviderName =
  | "generic"
  | "codex"
  | "chatgpt"
  | "claude"
  | "gemini"
  | "cursor"
  | "windsurf";

export interface KnowledgeUnit {
  id: string;
  type: KnowledgeUnitType;
  title: string;
  content: string;
  summary: string;
  priority: number;
  scope: string;
  source: string;
  version: string;
  tags: string[];
  dependencies: string[];
  relatedUnits: string[];
  providerCompatibility: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  confidence: number;
  hash: string;
}

export interface BrainEngineOptions {
  maxUnits?: number;
  useCache?: boolean;
}

export interface BrainEngineInput {
  projectRoot: string;
  task: string;
  provider: ProviderName | string;
  knowledgeUnits?: Partial<KnowledgeUnit>[];
  options?: BrainEngineOptions;
}

export interface StageInput {
  projectRoot: string;
  task: string;
  provider: ProviderName;
  options?: BrainEngineOptions;
}

export interface ResolveResult {
  units: KnowledgeUnit[];
  warnings: string[];
}

export interface OptimizeResult {
  units: KnowledgeUnit[];
  metrics: EfficiencyMetrics;
  warnings: string[];
}

export interface CompiledContext {
  id: string;
  projectId: string;
  unitIds: string[];
  purpose: string;
  createdAt: string;
  content: string;
  metrics: EfficiencyMetrics;
}

export interface ProviderContext {
  id: string;
  contextId: string;
  provider: ProviderName;
  content: string;
  unitIds: string[];
  createdAt: string;
}

export interface EfficiencyMetrics {
  contextId: string;
  includedUnitCount: number;
  omittedUnitCount: number;
  duplicateUnitCount: number;
  estimatedTokenCount: number;
  computedAt: string;
}

export interface DeltaResult {
  changed: boolean;
  previousHash: string | null;
  currentHash: string;
}

export interface EngineResult {
  projectId: string;
  provider: ProviderName;
  providerContext: ProviderContext;
  compiledContext: CompiledContext;
  metrics: EfficiencyMetrics;
  warnings: string[];
  cacheHit: boolean;
  delta: DeltaResult;
  outputPath: string;
  collectedUnitCount: number;
  normalizedUnitCount: number;
  resolvedUnitCount: number;
}

export interface BrainEngine {
  run(input: BrainEngineInput): Promise<EngineResult>;
  collect(input: BrainEngineInput): Promise<Partial<KnowledgeUnit>[]>;
  normalize(input: BrainEngineInput & { knowledgeUnits: Partial<KnowledgeUnit>[] }): Promise<KnowledgeUnit[]>;
  resolve(input: StageInput & { knowledgeUnits: KnowledgeUnit[] }): Promise<ResolveResult>;
  optimize(input: StageInput & { knowledgeUnits: KnowledgeUnit[]; warnings?: string[]; collectedUnitCount?: number; normalizedUnitCount?: number }): Promise<OptimizeResult>;
  compile(input: StageInput & { knowledgeUnits: KnowledgeUnit[]; metrics: EfficiencyMetrics; warnings?: string[] }): Promise<CompiledContext>;
  adapt(input: StageInput & { compiledContext: CompiledContext }): Promise<ProviderContext>;
}
