import { useEffect, useState } from 'react';
import { getBrandInitials } from '../../hooks/usePlatformBranding';

interface PlatformLogoProps {
  name: string;
  logoUrl?: string | null;
  imageClassName: string;
  fallbackClassName: string;
}

/**
 * Renders the platform logo URL when valid and reachable; gracefully falls back to
 * brand initials if the URL is empty, unsafe, or fails to load (no broken image icon).
 */
export default function PlatformLogo({
  name,
  logoUrl,
  imageClassName,
  fallbackClassName,
}: PlatformLogoProps) {
  const [failed, setFailed] = useState(false);
  const trimmed = logoUrl?.trim() || '';
  const isSafeUrl = /^https?:\/\//i.test(trimmed);

  useEffect(() => {
    setFailed(false);
  }, [trimmed]);

  if (isSafeUrl && !failed) {
    return (
      <img
        src={trimmed}
        alt={name}
        className={imageClassName}
        onError={() => setFailed(true)}
      />
    );
  }

  return <div className={fallbackClassName}>{getBrandInitials(name)}</div>;
}
