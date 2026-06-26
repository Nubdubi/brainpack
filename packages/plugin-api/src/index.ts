export type DetectionStatus = "Detected" | "Estimated" | "NeedsReview";

export interface DetectionItem {
  kind: "Programming language" | "Framework" | "Database" | "Cloud" | "CI" | "Automation" | "Platform" | "Package Manager" | "Build Tool";
  name: string;
  status: DetectionStatus;
  confidence: number;
  source: string;
  reason: string;
}

export interface ExtractedKnowledgeUnit {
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

export interface ExtractorPluginInput {
  projectRoot: string;
  detections: DetectionItem[];
}

export interface ExtractorPluginResult {
  knowledgeUnits: ExtractedKnowledgeUnit[];
  warnings: string[];
}

export interface BrainPackExtractorPlugin {
  id: string;
  name: string;
  version: string;
  extract(input: ExtractorPluginInput): Promise<ExtractorPluginResult> | ExtractorPluginResult;
}
