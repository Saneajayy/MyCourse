'use client';

import React, { useEffect, useState } from 'react';
import { getDefaultAvatarUrl } from '../../lib/avatars';

interface UserAvatarProps {
  /** Stable per-user identifier (prefer user.id so dashboard & comments match) */
  seed?: string | null;
  /** Optional Google/custom profile picture URL */
  avatarUrl?: string | null;
  /** Optional display name for accessible alt text */
  name?: string | null;
  /** Diameter in pixels */
  size?: number;
  className?: string;
}

/**
 * Circular user avatar.
 * - Shows `avatarUrl` (e.g. Google profile photo) when available and valid.
 * - Falls back to a deterministic illustrated avatar from `/cropped_avatars/`.
 */
export function UserAvatar({ seed, avatarUrl, name, size = 38, className = '' }: UserAvatarProps) {
  const [googleFailed, setGoogleFailed] = useState(false);

  useEffect(() => {
    setGoogleFailed(false);
  }, [avatarUrl]);

  const fallbackSrc = getDefaultAvatarUrl(seed || name || 'student');
  const useGoogle = Boolean(avatarUrl && !googleFailed);
  const src = useGoogle ? avatarUrl! : fallbackSrc;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name ? `${name} profile photo` : 'Profile photo'}
      referrerPolicy={useGoogle ? 'no-referrer' : undefined}
      onError={() => {
        if (useGoogle) setGoogleFailed(true);
      }}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover select-none bg-white/10 shrink-0 ${className}`}
      draggable={false}
    />
  );
}
