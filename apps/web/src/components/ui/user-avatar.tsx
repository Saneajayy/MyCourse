'use client';

import React from 'react';
import { getDefaultAvatarUrl } from '../../lib/avatars';

interface UserAvatarProps {
  /** Stable per-user identifier (prefer user.id so dashboard & comments match) */
  seed?: string | null;
  /** @deprecated Ignored — all users use illustrated avatars from /cropped_avatars/ */
  avatarUrl?: string | null;
  /** Optional display name for accessible alt text */
  name?: string | null;
  /** Diameter in pixels */
  size?: number;
  className?: string;
}

/**
 * Circular user avatar.
 * Assigns every user a deterministic illustrated avatar from `/cropped_avatars/`.
 */
export function UserAvatar({ seed, name, size = 38, className = '' }: UserAvatarProps) {
  const src = getDefaultAvatarUrl(seed || name || 'student');

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name ? `${name} profile photo` : 'Profile photo'}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover select-none bg-white/10 shrink-0 ${className}`}
      draggable={false}
    />
  );
}
