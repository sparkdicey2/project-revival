export function profileName(saved: string, chosen: string, metadata: Record<string, unknown>): string {
  if (saved.trim()) return saved;
  if (chosen.trim()) return chosen;
  for (const key of ['given_name', 'first_name', 'full_name', 'name']) {
    const value = metadata[key];
    if (typeof value === 'string' && value.trim()) return value.trim().split(/\s+/)[0] ?? '';
  }
  return '';
}