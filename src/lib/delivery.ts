/**
 * Honest delivery estimates for the CozyGlow Christmas store.
 *
 * Standard delivery is 8–12 business days and Priority dispatch is
 * 6–10 business days (Mon–Fri, excluding weekends). One business day
 * of handling/dispatch is added on top of transit, which is why an
 * order placed on Sat 28 Nov 2026 is estimated to arrive
 * Thu 10 – Wed 16 Dec (standard) and Tue 8 – Mon 14 Dec (priority).
 *
 * Cut-offs (all 23:59 GMT) — verified 28 Nov 2026 by counting
 * business days backwards from Christmas, EXCLUDING bank holidays:
 * - Standard: Mon 7 Dec 2026 — an order that day arrives
 *   Fri 18 – Thu 24 Dec (8–12 business days + 1 handling day).
 *   The old Wed 9 Dec cut-off was WRONG: a standard order on
 *   Wed 9 Dec arrives Tue 22 – Wed 30 Dec, i.e. potentially
 *   AFTER Christmas, so "order by Wed 9 Dec for Christmas
 *   delivery" promised what the late end of the window could
 *   not deliver.
 * - Priority: Wed 9 Dec 2026 — an order that day arrives
 *   Fri 18 – Thu 24 Dec (6–10 business days + 1 handling day).
 *   The old Thu 10 Dec cut-off was WRONG for the same reason:
 *   a Priority order on Thu 10 Dec arrives Mon 21 – Tue 29 Dec.
 * After Wed 9 Dec neither service can be relied on before
 * Christmas, and the site must say so instead of promising
 * Christmas delivery.
 *
 * NOTE: 7 Dec 2026 is a Monday and 9 Dec 2026 is a Wednesday —
 * verified with `date -d`.
 */

export const STANDARD_TRANSIT_MIN_DAYS = 8;
export const STANDARD_TRANSIT_MAX_DAYS = 12;
export const PRIORITY_TRANSIT_MIN_DAYS = 6;
export const PRIORITY_TRANSIT_MAX_DAYS = 10;

/** One business day of handling/dispatch before transit starts. */
export const HANDLING_BUSINESS_DAYS = 1;

export const STANDARD_DELIVERY_CUTOFF = new Date(
  Date.UTC(2026, 11, 7, 23, 59, 59)
);
export const PRIORITY_DELIVERY_CUTOFF = new Date(
  Date.UTC(2026, 11, 9, 23, 59, 59)
);
export const CHRISTMAS_DAY = new Date(Date.UTC(2026, 11, 25));

/**
 * UK bank holidays that fall inside the Christmas delivery windows.
 * Christmas Day Fri 25 Dec 2026 and Boxing Day Sat 26 Dec 2026
 * (observed Mon 28 Dec 2026), plus New Year's Day Fri 1 Jan 2027.
 * 26 Dec is a Saturday so it is already excluded as a weekend day.
 * Couriers do not deliver on these days, so counting them as
 * business days — as the old code did — pushed arrival windows
 * onto Christmas Day itself and understated the late end by
 * 1–2 days for orders placed in mid-December.
 */
const BANK_HOLIDAYS_UTC = new Set([
  Date.UTC(2026, 11, 25),
  Date.UTC(2026, 11, 28),
  Date.UTC(2027, 0, 1),
]);

export type DeliveryMode = "standard" | "priority-only" | "after-christmas";

export function isBusinessDay(date: Date): boolean {
  const day = date.getDay();
  if (day === 0 || day === 6) return false;
  const utcMidnight = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  return !BANK_HOLIDAYS_UTC.has(utcMidnight);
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
        ? "Mon 7 Dec"
        : mode === "priority-only"
          ? "Wed 9 Dec"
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
