export function renderProgress(value: number, width = 20): string {
  const normalized = Math.max(0, Math.min(100, Math.round(value)));
  const filled = Math.round((normalized / 100) * width);
  return `${"█".repeat(filled)}${"░".repeat(width - filled)} ${normalized}%`;
}
