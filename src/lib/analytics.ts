"use client";

export type AnalyticsParams = Record<string, string | number>;

export function track(_name: string, _params?: AnalyticsParams) {
  // No-op local telemetry adapter — avoids external third-party beacons during local execution.
}

export function eventForUrl(_href: string): { name: string; params: AnalyticsParams } | null {
  return null;
}

export function trackCtaFromAnchor(_anchor: HTMLAnchorElement) {
  // No-op local telemetry adapter
}
