export interface BrainPackContext {
  id: string;
  projectId: string;
  unitIds: string[];
  purpose: string;
  content: string;
  metrics: Record<string, unknown>;
  createdAt: string;
}
