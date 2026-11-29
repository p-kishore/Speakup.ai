/** Only same-origin app paths. Rejects protocol-relative and backslash tricks. */
export function safeNextPath(next: string | null | undefined): string {
  if (!next) return '/today'
  let decoded = next
  try {
    decoded = decodeURIComponent(next)
  } catch {
    return '/today'
  }
  if (!decoded.startsWith('/') || decoded.startsWith('//') || decoded.startsWith('/\\')) return '/today'
  if (decoded.includes('\\') || decoded.includes('://') || decoded.includes('\0')) return '/today'
  if (!/^\/[A-Za-z0-9/_.?=&%-]*$/.test(decoded)) return '/today'
  return decoded
}
