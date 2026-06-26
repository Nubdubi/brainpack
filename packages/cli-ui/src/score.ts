import { renderProgress } from "./progress.js";

export function scoreLabel(score: number): "Poor" | "Fair" | "Good" | "Excellent" | "Outstanding" {
  if (score >= 95) return "Outstanding";
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 40) return "Fair";
  return "Poor";
}

export function renderScore(score: number): string {
  const normalized = Math.max(0, Math.min(100, Math.round(score)));
  return `${normalized}/100 ${renderProgress(normalized, 20)} ${scoreLabel(normalized)}`;
}
