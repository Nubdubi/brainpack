import { rule, strongRule, wrapText } from "./box.js";
import { icon } from "./icons.js";
import { defaultTheme, normalizeWidth } from "./theme.js";

export interface HeaderInput {
  version: string;
  project: string;
  command: string;
  width?: number;
  unicode?: boolean;
}

export function renderHeader(input: HeaderInput): string {
  const width = normalizeWidth(input.width);
  const unicode = input.unicode ?? true;
  return [
    strongRule(width),
    `${icon("brainpack", unicode)} BrainPack`.trim(),
    `Version: ${input.version}`,
    `Project: ${input.project}`,
    `Command: ${input.command}`,
    strongRule(width),
  ].join("\n");
}

export function renderSection(title: string, lines: string[], width = defaultTheme.width): string {
  const output = [rule("─", width), title];
  for (const line of lines) output.push(...wrapText(line, width));
  return output.join("\n");
}

export function renderFooter(version: string, width = defaultTheme.width): string {
  return [
    rule("─", width),
    `BrainPack v${version}`,
    defaultTheme.repositoryUrl,
  ].join("\n");
}

export { rule, strongRule, wrapText } from "./box.js";
export { icons, icon } from "./icons.js";
export { renderProgress } from "./progress.js";
export { renderScore, scoreLabel } from "./score.js";
export { renderStatus, type Status } from "./status.js";
export { renderTable } from "./table.js";
export { defaultTheme, normalizeWidth, type CliTheme } from "./theme.js";
