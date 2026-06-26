export interface EfficiencyMetrics {
  contextId: string;
  includedUnitCount: number;
  omittedUnitCount: number;
  duplicateUnitCount: number;
  estimatedTokenCount: number;
  computedAt: string;
}
