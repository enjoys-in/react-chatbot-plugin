import { useEffect, useState } from 'react';

export interface RotatingIndexOptions {
  /** Time per item in ms. */
  interval: number;
  /** Wrap to the first item after the last (default true). */
  loop?: boolean;
  /** Hold the current item, e.g. while hovered. The full interval restarts on resume. */
  paused?: boolean;
}

/** Index of the item to show, advancing every `interval` ms. Stays at 0 for fewer than two items. */
export function useRotatingIndex(count: number, { interval, loop = true, paused = false }: RotatingIndexOptions): number {
  const [index, setIndex] = useState(0);
  const current = index < count ? index : 0;
  const atEnd = !loop && current >= count - 1;

  useEffect(() => {
    if (count < 2 || paused || atEnd || interval <= 0) return;
    const timer = setTimeout(() => setIndex((current + 1) % count), interval);
    return () => clearTimeout(timer);
  }, [count, interval, paused, atEnd, current]);

  return current;
}
