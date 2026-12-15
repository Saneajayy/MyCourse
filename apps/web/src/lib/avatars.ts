const AVATAR_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;

/**
 * Complete list of individually cropped avatar illustrations in /public/cropped_avatars.
 * Built deterministically from image_0A.png .. image_58G.png (468 images total).
 */
export const CROPPED_AVATARS: readonly string[] = (() => {
  const list: string[] = [];
  for (let i = 0; i <= 58; i++) {
    for (const letter of AVATAR_LETTERS) {
      if (i === 15 && (letter === 'F' || letter === 'G' || letter === 'H')) continue;
      if (i === 58 && letter === 'H') continue;
      list.push(`/cropped_avatars/image_${i}${letter}.png`);
    }
  }
  return list;
})();

/**
 * FNV-1a 32-bit hash for uniform deterministic avatar selection per user.
 */
function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Returns a deterministic illustrated avatar path from /cropped_avatars for a given user seed
 * (typically user.id so the same user gets the same avatar across dashboard and comments).
 */
export function getDefaultAvatarUrl(seed?: string | null): string {
  const normalized = (seed || 'student').trim().toLowerCase();
  const idx = hashSeed(normalized) % CROPPED_AVATARS.length;
  return CROPPED_AVATARS[idx] ?? '/cropped_avatars/image_0A.png';
}
