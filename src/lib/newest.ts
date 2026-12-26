/**
 * How it is now, from an observer that watches one element. While the page is
 * busy several entries gather and arrive together, the oldest first. Whoever
 * goes by the first may take something for out of sight that is in plain view,
 * and hears no more until it is scrolled away and back.
 */
export const newest = (entries: IntersectionObserverEntry[]) => entries[entries.length - 1];
