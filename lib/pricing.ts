// lib/pricing.ts
// Single source of truth for subscription prices (EUR).
// Approved by the owner (Phase 1, 2026-12). Change prices ONLY here.

export type DeviceCount = 1 | 2 | 3;
export type DurationMonths = 3 | 6 | 12;

export const DEVICE_OPTIONS: readonly DeviceCount[] = [1, 2, 3] as const;
export const DURATION_OPTIONS: readonly DurationMonths[] = [3, 6, 12] as const;

/** Approved price table: PRICES[devices][months] = total price in EUR. */
export const PRICES: Readonly<Record<DeviceCount, Readonly<Record<DurationMonths, number>>>> = Object.freeze({
  1: Object.freeze({ 3: 29, 6: 39, 12: 59 }),
  2: Object.freeze({ 3: 35, 6: 45, 12: 75 }),
  3: Object.freeze({ 3: 45, 6: 59, 12: 99 }),
});

export const CURRENCY = 'EUR';

/** Total price (EUR) for a plan. */
export function getPrice(devices: DeviceCount, months: DurationMonths): number {
  return PRICES[devices][months];
}

/** Monthly equivalent, rounded to cents. */
export function getMonthlyPrice(devices: DeviceCount, months: DurationMonths): number {
  return Math.round((getPrice(devices, months) / months) * 100) / 100;
}

/**
 * Savings of a plan versus paying the 3-month plan repeatedly for the same
 * period (same number of devices), as a whole percentage (rounded down).
 * Example: 1 device, 12 months = 59 € vs 4 × 29 € = 116 € -> 49 %.
 */
export function getSavingsVsQuarterly(devices: DeviceCount, months: DurationMonths): number {
  const quarterly = getPrice(devices, 3);
  const reference = quarterly * (months / 3);
  return Math.floor(((reference - getPrice(devices, months)) / reference) * 100);
}

/** Lowest monthly equivalent across all plans (used for "Desde X € / mes"). */
export function getLowestMonthlyPrice(): number {
  let lowest = Infinity;
  for (const d of DEVICE_OPTIONS) {
    for (const m of DURATION_OPTIONS) {
      lowest = Math.min(lowest, getMonthlyPrice(d, m));
    }
  }
  return lowest;
}

const eurWhole = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const eurCents = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Spanish formatting, e.g. "59 €". */
export function formatEuro(value: number): string {
  return eurWhole.format(value);
}

/** Spanish formatting with cents, e.g. "4,92 €". */
export function formatEuroCents(value: number): string {
  return eurCents.format(value);
}

/** Spanish decimal formatting without currency symbol, e.g. "4,92". */
export function formatDecimal(value: number): string {
  return value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** All nine plans, for structured data and tests. */
export function getAllPlans() {
  return DEVICE_OPTIONS.flatMap((devices) =>
    DURATION_OPTIONS.map((months) => ({
      devices,
      months,
      price: getPrice(devices, months),
      monthly: getMonthlyPrice(devices, months),
    }))
  );
}
