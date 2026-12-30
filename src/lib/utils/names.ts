const PREFIX_TITLES = new Set([
  "h",
  "hj",
  "dr",
  "drs",
  "dra",
  "ir",
  "prof",
  "kh",
  "ust",
  "ustadz",
  "ustadzah",
  "muhammad",
  "muh",
  "moh",
  "mohammad",
  "m",
  "siti",
  "nur",
  "mas",
  "mbak",
]);

/**
 * Extracts a clean, concise display name for cover/hero/closing typography.
 * Example:
 *  - "Muhammad Reza Pratama, S.E." -> "Reza"
 *  - "Aisyah Nurul Hasanah, S.Pd." -> "Aisyah"
 *  - "Budi" -> "Budi"
 */
export function getShortDisplayName(fullName: string | null | undefined): string {
  if (!fullName) return "";
  // Strip trailing academic degrees after the first comma
  const beforeComma = fullName.split(",")[0]?.trim() ?? "";
  const words = beforeComma.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0];

  const firstNormalized = words[0].replace(/\.+$/g, "").toLowerCase();
  if (PREFIX_TITLES.has(firstNormalized) && words.length >= 2) {
    // Skip prefix title (and optionally second prefix like "H. Muh.")
    for (let i = 1; i < words.length; i++) {
      const candidateNorm = words[i].replace(/\.+$/g, "").toLowerCase();
      if (!PREFIX_TITLES.has(candidateNorm)) {
        return words[i];
      }
    }
    return words[1];
  }

  return words[0];
}
