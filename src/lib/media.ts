/** Public URL for a stored photo. Served by app/media/[...key] from R2. */
export function mediaUrl(storageKey: string) {
  return `/media/${storageKey}`;
}
