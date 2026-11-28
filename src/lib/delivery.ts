/**
 * Honest delivery estimates for the CozyGlow Christmas store.
 *
 * Standard delivery is 8–12 business days and Priority dispatch is
 * 6–10 business days (Mon–Fri, excluding weekends). One business day
 * of handling/dispatch is added on top of transit, which is why an
 * order placed on Sat 28 Nov 2026 is estimated to arrive
 * Thu 10 – Wed 16 Dec (standard) and Tue 8 – Mon 14 Dec (priority).
 *
 * Cut-offs (all 23:59 GMT):
 * - Standard: Wed 9 Dec 2026 — the last day a standard order can
 *   still arrive before Christmas (25 Dec).
 * - Priority: Thu 10 Dec 2026 — the last day a Priority order can
 *   still arrive before Christmas.
 * After 10 Dec neither service can be relied on before Christmas,
 * and the site must say so instead of promising Christmas delivery.
 *
 * NOTE: 9 Dec 2026 is a Wednesday (not Tuesday) and 10 Dec 2026 is a
 * Thursday — verified with `date -d`.
 */

export const STANDARD_TRANSIT_MIN_DAYS = 8;
export const STANDARD_TRANSIT_MAX_DAYS = 12;
export const PRIORITY_TRANSIT_MIN_DAYS = 6;
export const PRIORITY_TRANSIT_MAX_DAYS = 10;

/** One business day of handling/dispatch before transit starts. */
export const HANDLING_BUSINESS_DAYS = 1;

export const STANDARD_DELIVERY_CUTOFF = new Date(
  Date.UTC(2026, 11, 9, 23, 59, 59)
);
export const PRIORITY_DELIVERY_CUTOFF = new Date(
  Date.UTC(2026, 11, 10, 23, 59, 59)
);
export const CHRISTMAS_DAY = new Date(Date.UTC(2026, 11, 25));

export type DeliveryMode = "standard" | "priority-only" | "after-christmas";

export function isBusinessDay(date: Date): boolean {
  const day = date.getDay();
  return day !== 0 && day !== 6;
}

/** Advance `count` business days from `from` (the next business day counts as 1). */
export function addBusinessDays(from: Date, count: number): Date {
  const result = new Date(from);
  let remaining = count;
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    if (isBusinessDay(result)) remaining -= 1;
  }
  return result;
}

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Europe/London",
});

export function formatDeliveryDate(date: Date): string {
  return dayFormatter.format(date);
}

/**
 * Arrival window for a given transit range, including handling.
 * Returns e.g. "Thu 10 – Wed 16 Dec" (month omitted on the start date
 * when both dates are in the same month).
 */
export function getDeliveryWindow(
  from: Date,
  minTransitDays: number,
  maxTransitDays: number
): { start: Date; end: Date; label: string } {
  const start = addBusinessDays(
    from,
    minTransitDays + HANDLING_BUSINESS_DAYS
  );
  const end = addBusinessDays(from, maxTransitDays + HANDLING_BUSINESS_DAYS);
  const startLabel = formatDeliveryDate(start);
  const endLabel = formatDeliveryDate(end);
  const label =
    start.getMonth() === end.getMonth()
      ? `${startLabel.replace(/ [A-Za-z]+$/, "")} – ${endLabel}`
      : `${startLabel} – ${endLabel}`;
  return { start, end, label };
}

export function getStandardDeliveryWindow(from: Date = new Date()) {
  return getDeliveryWindow(
    from,
    STANDARD_TRANSIT_MIN_DAYS,
    STANDARD_TRANSIT_MAX_DAYS
  );
}

export function getPriorityDeliveryWindow(from: Date = new Date()) {
  return getDeliveryWindow(
    from,
    PRIORITY_TRANSIT_MIN_DAYS,
    PRIORITY_TRANSIT_MAX_DAYS
  );
}

export function getDeliveryMode(now: Date = new Date()): DeliveryMode {
  if (now.getTime() <= STANDARD_DELIVERY_CUTOFF.getTime()) return "standard";
  if (now.getTime() <= PRIORITY_DELIVERY_CUTOFF.getTime())
    return "priority-only";
  return "after-christmas";
}

export interface DeliveryStatus {
  mode: DeliveryMode;
  standardWindow: ReturnType<typeof getStandardDeliveryWindow>;
  priorityWindow: ReturnType<typeof getPriorityDeliveryWindow>;
  /** The live cut-off the countdown should count down to, or null once both have passed. */
  activeCutoff: Date | null;
  activeCutoffLabel: string | null;
}

export function getDeliveryStatus(now: Date = new Date()): DeliveryStatus {
  const mode = getDeliveryMode(now);
  return {
    mode,
    standardWindow: getStandardDeliveryWindow(now),
    priorityWindow: getPriorityDeliveryWindow(now),
    activeCutoff:
      mode === "standard"
        ? STANDARD_DELIVERY_CUTOFF
        : mode === "priority-only"
          ? PRIORITY_DELIVERY_CUTOFF
          : null,
    activeCutoffLabel:
      mode === "standard"
        ? "Wed 9 Dec"
        : mode === "priority-only"
          ? "Thu 10 Dec"
          : null,
  };
}

/** Format a millisecond countdown as e.g. "11d 04h 17m 42s" or "04h 17m 42s". */
export function formatCountdown(milliseconds: number): string {
  const safe = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}
