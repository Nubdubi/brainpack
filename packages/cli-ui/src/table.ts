export function renderTable(rows: string[][], width = 80): string {
  if (rows.length === 0) return "";
  const columns = Math.max(...rows.map((row) => row.length));
  const sizes = Array.from({ length: columns }, (_, index) => Math.max(...rows.map((row) => String(row[index] ?? "").length)));
  return rows
    .map((row) => row.map((cell, index) => String(cell ?? "").padEnd(sizes[index])).join("  ").slice(0, width))
    .join("\n");
}
