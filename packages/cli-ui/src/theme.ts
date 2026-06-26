export interface CliTheme {
  width: number;
  unicode: boolean;
  repositoryUrl: string;
}

export const defaultTheme: CliTheme = {
  width: 80,
  unicode: true,
  repositoryUrl: "https://github.com/brainpack/brainpack",
};

export function normalizeWidth(width?: number): number {
  if (!width || !Number.isFinite(width)) return defaultTheme.width;
  return Math.max(80, Math.min(120, Math.round(width)));
}
