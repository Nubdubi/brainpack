import { defaultTheme, normalizeWidth } from "./theme.js";

export function rule(char = "─", width = defaultTheme.width): string {
  return char.repeat(normalizeWidth(width));
}

export function strongRule(width = defaultTheme.width): string {
  return "═".repeat(normalizeWidth(width));
}

export function wrapText(text: string, width = defaultTheme.width): string[] {
  const max = normalizeWidth(width);
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (`${current} ${word}`.length <= max) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}
