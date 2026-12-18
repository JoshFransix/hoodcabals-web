export function errorText(err: unknown, fallback: string): string {
  const data = (err as { data?: { message?: string } }).data
  return data?.message || fallback
}
