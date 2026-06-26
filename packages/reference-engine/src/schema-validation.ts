import { promises as fs } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import type { EngineResult, KnowledgeUnit } from "./types.js";

type JsonSchema = {
  type?: string;
  required?: string[];
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  enum?: unknown[];
  minLength?: number;
  minimum?: number;
  maximum?: number;
  uniqueItems?: boolean;
};

type SchemaName = "knowledge-unit" | "context" | "efficiency-metrics" | "provider-context" | "brainpack-project";

const SCHEMA_FILES: Record<SchemaName, string> = {
  "knowledge-unit": "spec/bps/knowledge-unit.schema.json",
  context: "spec/bps/context.schema.json",
  "efficiency-metrics": "spec/bps/efficiency-metrics.schema.json",
  "provider-context": "spec/bps/provider-context.schema.json",
  "brainpack-project": "spec/bps/brainpack-project.schema.json"
};

export interface SchemaValidationResult {
  valid: boolean;
  errors: string[];
}

const DEFAULT_REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

export async function validateEngineResult(result: EngineResult, repoRoot = DEFAULT_REPO_ROOT): Promise<SchemaValidationResult> {
  const errors: string[] = [];
  errors.push(...(await validateAgainstBps("context", result.compiledContext, repoRoot, "Context")));
  errors.push(...(await validateAgainstBps("efficiency-metrics", result.metrics, repoRoot, "EfficiencyMetrics")));
  errors.push(...(await validateAgainstBps("provider-context", result.providerContext, repoRoot, "ProviderContext")));
  errors.push(...(await validateAgainstBps("brainpack-project", projectContract(result), repoRoot, "BrainPackProject")));
  return {
    valid: errors.length === 0,
    errors
  };
}

export async function validateKnowledgeUnits(units: KnowledgeUnit[], repoRoot: string): Promise<SchemaValidationResult> {
  const errors: string[] = [];
  for (const unit of units) {
    errors.push(...(await validateAgainstBps("knowledge-unit", unit, repoRoot, `KnowledgeUnit '${unit.id}'`)));
  }
  return {
    valid: errors.length === 0,
    errors
  };
}

async function validateAgainstBps(name: SchemaName, value: unknown, repoRoot: string, label: string): Promise<string[]> {
  const schemaPath = path.join(repoRoot, SCHEMA_FILES[name]);
  const schema = JSON.parse(await fs.readFile(schemaPath, "utf8")) as JsonSchema;
  return validateValue(schema, value, label);
}

function validateValue(schema: JsonSchema, value: unknown, label: string): string[] {
  const errors: string[] = [];
  if (schema.type && !matchesType(schema.type, value)) {
    errors.push(`${label}: expected ${schema.type}`);
    return errors;
  }

  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${label}: unsupported enum value '${String(value)}'`);
  }

  if (schema.type === "string" && typeof value === "string" && schema.minLength && value.length < schema.minLength) {
    errors.push(`${label}: string shorter than ${schema.minLength}`);
  }

  if ((schema.type === "number" || schema.type === "integer") && typeof value === "number") {
    if (typeof schema.minimum === "number" && value < schema.minimum) {
      errors.push(`${label}: number below ${schema.minimum}`);
    }
    if (typeof schema.maximum === "number" && value > schema.maximum) {
      errors.push(`${label}: number above ${schema.maximum}`);
    }
  }

  if (schema.type === "array" && Array.isArray(value)) {
    if (schema.uniqueItems && new Set(value.map((item) => JSON.stringify(item))).size !== value.length) {
      errors.push(`${label}: array items must be unique`);
    }
    if (schema.items) {
      value.forEach((item, index) => {
        errors.push(...validateValue(schema.items as JsonSchema, item, `${label}[${index}]`));
      });
    }
  }

  if (schema.type === "object" && value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    for (const required of schema.required ?? []) {
      if (!(required in record)) {
        errors.push(`${label}: missing required field '${required}'`);
      }
    }
    for (const [key, childSchema] of Object.entries(schema.properties ?? {})) {
      if (key in record) {
        errors.push(...validateValue(childSchema, record[key], `${label}.${key}`));
      }
    }
  }

  return errors;
}

function matchesType(type: string, value: unknown): boolean {
  if (type === "array") return Array.isArray(value);
  if (type === "integer") return typeof value === "number" && Number.isInteger(value);
  if (type === "object") return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  return typeof value === type;
}

function projectContract(result: EngineResult): Record<string, unknown> {
  return {
    id: result.projectId,
    name: path.basename(result.projectId),
    version: "0.1.1",
    knowledgeUnitIds: result.compiledContext.unitIds,
    createdAt: result.compiledContext.createdAt,
    updatedAt: result.compiledContext.createdAt
  };
}
