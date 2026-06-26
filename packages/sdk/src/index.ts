import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { runAcceptance } from "@brainpack/acceptance";
import { detectProject } from "@brainpack/detector";
import { extractProject } from "@brainpack/extractor";
import { createPlugin, doctorPlugin, lintPlugin, packagePlugin, testPlugin, validatePlugin, type PluginTemplate } from "@brainpack/pdk";
import { createBrainEngine, type BrainEngineInput, type ProviderName } from "@brainpack/reference-engine";

const execFileAsync = promisify(execFile);

type BrainPackEventName =
  | "detect:start"
  | "detect:finish"
  | "extract:start"
  | "extract:finish"
  | "context:start"
  | "context:finish"
  | "acceptance:start"
  | "acceptance:finish";

type BrainPackProgressStage = "Detect" | "Extract" | "Optimize" | "Compile" | "Acceptance" | "Complete";

type BrainPackEvent = {
  name: BrainPackEventName;
  projectRoot?: string;
  target?: string;
};

type BrainPackProgress = {
  stage: BrainPackProgressStage;
  current: number;
  total: number;
};

type SdkCallbacks = {
  onEvent?: (event: BrainPackEvent) => void;
  onProgress?: (progress: BrainPackProgress) => void;
};

type ProjectOptions = SdkCallbacks & {
  projectRoot?: string;
};

type ContextOptions = SdkCallbacks & {
  projectRoot?: string;
  task?: string;
  provider?: ProviderName | string;
  knowledgeUnits?: BrainEngineInput["knowledgeUnits"];
  options?: BrainEngineInput["options"];
};

type AcceptanceOptions = SdkCallbacks & {
  target?: string;
  cwd?: string;
};

type ValidationResult = {
  ok: boolean;
  output: string;
  errors: string[];
};

type RootOptions = {
  rootDir?: string;
};

type PluginOptions =
  | ({ action: "create"; name: string; template?: PluginTemplate; cwd?: string } & SdkCallbacks)
  | ({ action: "test" | "package" | "lint" | "doctor" | "validate"; cwd?: string } & SdkCallbacks);

function rootFromOptions(projectRoot?: string): string {
  return resolve(projectRoot ?? process.cwd());
}

function emit(callbacks: SdkCallbacks, name: BrainPackEventName, data: Omit<BrainPackEvent, "name"> = {}): void {
  callbacks.onEvent?.({ name, ...data });
}

function progress(callbacks: SdkCallbacks, stage: BrainPackProgressStage, current: number, total: number): void {
  callbacks.onProgress?.({ stage, current, total });
}

function isBrainPackRoot(root: string): boolean {
  return (
    existsSync(resolve(root, "package.json")) &&
    existsSync(resolve(root, "VERSION")) &&
    existsSync(resolve(root, "spec")) &&
    existsSync(resolve(root, "packages")) &&
    existsSync(resolve(root, "brainpack"))
  );
}

function findBrainPackRoot(startDir: string): string | undefined {
  let current = resolve(startDir);
  while (true) {
    if (isBrainPackRoot(current)) {
      return current;
    }
    const parent = dirname(current);
    if (parent === current) {
      return undefined;
    }
    current = parent;
  }
}

function repoRoot(options: RootOptions = {}): string | undefined {
  if (options.rootDir) {
    const root = resolve(options.rootDir);
    return isBrainPackRoot(root) ? root : undefined;
  }
  return findBrainPackRoot(process.cwd()) ?? findBrainPackRoot(resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", ".."));
}

function rootResolutionFailure(options: RootOptions = {}): ValidationResult {
  const base = options.rootDir ? resolve(options.rootDir) : process.cwd();
  const message = `BrainPack repository root not found from ${base}. Expected package.json, VERSION, spec/, packages/, and brainpack.`;
  return { ok: false, output: message, errors: [message] };
}

async function runSpecValidation(args: ["spec", "validate"] | ["release", "validate"], options: RootOptions = {}): Promise<ValidationResult> {
  const root = repoRoot(options);
  if (!root) {
    return rootResolutionFailure(options);
  }
  try {
    const { stdout, stderr } = await execFileAsync("python3", ["tools/spec_validate.py", ...args], { cwd: root });
    return { ok: true, output: `${stdout}${stderr}`, errors: [] };
  } catch (error) {
    const failure = error as { stdout?: string; stderr?: string; message?: string };
    const output = `${failure.stdout ?? ""}${failure.stderr ?? ""}`;
    const errors = output.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2));
    return { ok: false, output: output || failure.message || "Validation failed.", errors };
  }
}

export async function detect(options: ProjectOptions = {}) {
  const projectRoot = rootFromOptions(options.projectRoot);
  emit(options, "detect:start", { projectRoot });
  progress(options, "Detect", 1, 2);
  const result = await detectProject(projectRoot);
  progress(options, "Complete", 2, 2);
  emit(options, "detect:finish", { projectRoot });
  return result;
}

export async function extract(options: ProjectOptions & { write?: boolean } = {}) {
  const projectRoot = rootFromOptions(options.projectRoot);
  emit(options, "extract:start", { projectRoot });
  progress(options, "Detect", 1, 3);
  progress(options, "Extract", 2, 3);
  const result = await extractProject(projectRoot, { write: options.write });
  progress(options, "Complete", 3, 3);
  emit(options, "extract:finish", { projectRoot });
  return result;
}

export async function context(options: ContextOptions = {}) {
  const projectRoot = rootFromOptions(options.projectRoot);
  const provider = options.provider ?? "generic";
  emit(options, "context:start", { projectRoot });
  progress(options, "Extract", 1, 4);
  const engine = createBrainEngine();
  progress(options, "Optimize", 2, 4);
  progress(options, "Compile", 3, 4);
  const result = await engine.run({
    projectRoot,
    task: options.task ?? "Generate BrainPack context",
    provider,
    knowledgeUnits: options.knowledgeUnits,
    options: options.options,
  });
  progress(options, "Complete", 4, 4);
  emit(options, "context:finish", { projectRoot });
  return result;
}

export async function acceptance(options: AcceptanceOptions = {}) {
  const target = options.target;
  emit(options, "acceptance:start", { target });
  progress(options, "Acceptance", 1, 2);
  const report = await runAcceptance(target, { cwd: options.cwd ?? process.cwd() });
  progress(options, "Complete", 2, 2);
  emit(options, "acceptance:finish", { target });
  return report;
}

export async function validate(options: RootOptions = {}): Promise<ValidationResult> {
  return runSpecValidation(["spec", "validate"], options);
}

export async function release(options: RootOptions = {}): Promise<ValidationResult> {
  return runSpecValidation(["release", "validate"], options);
}

export async function validateSpec(options: RootOptions = {}): Promise<ValidationResult> {
  return validate(options);
}

export async function validateRelease(options: RootOptions = {}): Promise<ValidationResult> {
  return release(options);
}

export async function plugin(options: PluginOptions) {
  if (options.action === "create") {
    return createPlugin(options.name, { cwd: options.cwd, template: options.template });
  }
  const cwd = options.cwd ?? process.cwd();
  if (options.action === "test") {
    return testPlugin(cwd);
  }
  if (options.action === "package") {
    return packagePlugin(cwd);
  }
  if (options.action === "lint") {
    return lintPlugin(cwd);
  }
  if (options.action === "doctor") {
    return doctorPlugin(cwd);
  }
  return validatePlugin(cwd);
}

export async function version(options: RootOptions = {}): Promise<string> {
  const root = repoRoot(options);
  if (!root) {
    throw new Error(rootResolutionFailure(options).output);
  }
  return (await readFile(resolve(root, "VERSION"), "utf-8")).trim();
}
