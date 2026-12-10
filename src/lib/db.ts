import "server-only";

/**
 * Node runtime database adapter indicator.
 * All data helpers in `src/lib/*` persist natively via `@/lib/local-store` when no external SQL binding is attached.
 */
export async function getDb(): Promise<null> {
  return null;
}
