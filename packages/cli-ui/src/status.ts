export type Status = "PASS" | "FAIL" | "WARNING" | "INFO" | "SKIPPED" | "UNKNOWN";

const labels: Record<Status, string> = {
  PASS: "PASS",
  FAIL: "FAIL",
  WARNING: "WARNING",
  INFO: "INFO",
  SKIPPED: "SKIPPED",
  UNKNOWN: "UNKNOWN",
};

export function renderStatus(status: Status): string {
  return `[${labels[status] ?? labels.UNKNOWN}]`;
}
