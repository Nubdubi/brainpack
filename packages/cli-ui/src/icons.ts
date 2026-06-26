export const icons = {
  brainpack: "🧠",
  project: "📁",
  knowledge: "📦",
  optimization: "⚡",
  ai: "🤖",
  plugins: "🧩",
  score: "📊",
  recommendations: "💡",
  warning: "⚠",
  success: "✅",
  error: "❌",
  information: "ℹ",
} as const;

export function icon(name: keyof typeof icons, unicode = true): string {
  return unicode ? icons[name] : "";
}
