export type KnowledgeCategory =
  | "Project"
  | "Language"
  | "Framework"
  | "Platform"
  | "Architecture"
  | "State Management"
  | "Routing"
  | "Backend"
  | "Database"
  | "Authentication"
  | "API"
  | "Security"
  | "Storage"
  | "Realtime"
  | "Dependency"
  | "Package Manager"
  | "Testing"
  | "Documentation"
  | "CI/CD"
  | "Containerization"
  | "Deployment"
  | "Monitoring"
  | "Build"
  | "Code Generation"
  | "Configuration"
  | "Plugin"
  | "Tool"
  | "Workflow"
  | "Decision"
  | "Memory"
  | "Other";

export interface KnowledgeUnit {
  id: string;
  type: string;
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

export interface ClassifiedKnowledge {
  knowledgeUnit: KnowledgeUnit;
  category: KnowledgeCategory;
  subCategory: string | null;
  reason: string;
  confidence: number;
}

export interface ClassificationSummary {
  total: number;
  categories: Record<string, number>;
  detected: number;
  notDetected: number;
  other: number;
}

export interface ClassificationResult {
  classifiedKnowledge: ClassifiedKnowledge[];
  summary: ClassificationSummary;
}
