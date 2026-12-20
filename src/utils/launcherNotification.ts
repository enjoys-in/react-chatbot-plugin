import { isValidElement } from 'react';
import type { ReactNode } from 'react';
import type { LauncherNotificationConfig, LauncherNotificationItem } from '../types/config';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const JUST_NOW = 'Just now';

const isItem = (entry: ReactNode | LauncherNotificationItem): entry is LauncherNotificationItem =>
  entry != null && typeof entry === 'object' && !Array.isArray(entry) && !isValidElement(entry);

/**
 * The popup's slides, each with the config's fields filled in. A config with
 * only `message` yields a single slide.
 */
export function notificationItems(config: LauncherNotificationConfig): LauncherNotificationItem[] {
  const base: LauncherNotificationItem = {
    heading: config.heading,
    message: config.message,
    avatar: config.avatar,
    sender: config.sender,
    timestamp: config.timestamp,
  };
  const entries = config.messages?.filter((m) => m != null && m !== false && m !== '') ?? [];
  if (entries.length === 0) return [base];
  return entries.map((entry) => (isItem(entry) ? { ...base, ...entry } : { ...base, message: entry }));
}

/** "Just now", "1 min ago", "5 min ago", "2 hr ago" for time elapsed since a moment. */
export function formatElapsed(elapsedMs: number): string {
  if (elapsedMs < MINUTE_MS) return JUST_NOW;
  if (elapsedMs < HOUR_MS) return `${Math.floor(elapsedMs / MINUTE_MS)} min ago`;
  return `${Math.floor(elapsedMs / HOUR_MS)} hr ago`;
}
