const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Data together with the moment it was requested (epoch milliseconds). */
export interface Snapshot<T> {
  data: T;
  requestedAt: number;
}

export function isFresh({ requestedAt }: Snapshot<unknown>, now: number): boolean {
  const age = now - requestedAt;
  // A negative age means the clock was moved back, so the date cannot be trusted.
  return age >= 0 && age <= ONE_DAY_MS;
}
