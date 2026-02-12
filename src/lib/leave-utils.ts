import type { Holiday } from "./types";

export function calculateLeaveDays(
  startDate: string,
  endDate: string,
  holidays: Holiday[],
  isHalfDay: boolean
): number {
  if (isHalfDay) return 0.5;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const holidayDates = new Set(holidays.map((h) => h.date));

  let count = 0;
  const current = new Date(start);

  while (current <= end) {
    const day = current.getDay();
    const dateStr = current.toISOString().split("T")[0];

    // Exclude weekends (0=Sun, 6=Sat) and holidays
    if (day !== 0 && day !== 6 && !holidayDates.has(dateStr)) {
      count++;
    }

    current.setDate(current.getDate() + 1);
  }

  return count;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "approved":
      return "success";
    case "pending":
      return "warning";
    case "rejected":
      return "danger";
    case "cancelled":
      return "neutral";
    default:
      return "neutral";
  }
}
