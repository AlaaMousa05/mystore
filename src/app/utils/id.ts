// Generates a reasonably unique id for client-side state (toasts, orders).
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  // Fallback for environments without `crypto.randomUUID()`.
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

