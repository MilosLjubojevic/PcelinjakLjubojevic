const MONTHS = [
  "januar", "februar", "mart", "april", "maj", "jun",
  "jul", "avgust", "septembar", "oktobar", "novembar", "decembar",
]

/** "2026-02-21" → "21. februar 2026." (no Intl dependency, same on server and client) */
export function formatPostDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return iso
  return `${d}. ${MONTHS[m - 1]} ${y}.`
}
