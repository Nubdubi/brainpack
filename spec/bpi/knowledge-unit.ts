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

export interface ProviderCompatibility {
  supportedProviders?: string[];
  unsupportedProviders?: string[];
  models?: string[];
  tools?: string[];
  notes?: string;
  [key: string]: unknown;
}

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
  providerCompatibility: ProviderCompatibility;
  createdAt: string;
  updatedAt: string;
  confidence: number;
  hash: string;
}
