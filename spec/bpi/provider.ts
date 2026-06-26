export interface ProviderContext {
  id: string;
  contextId: string;
  provider: string;
  content: string;
  unitIds: string[];
  createdAt: string;
}

export interface ProviderAdapter {
  id: string;
  provider: string;
  version: string;
}
