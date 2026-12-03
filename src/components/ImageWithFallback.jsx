import { useEffect, useState } from 'react';
import { Disc3 } from 'lucide-react';

// <img> with graceful fallback to a placeholder icon when the
// image fails to load or no URL is provided.
export default function ImageWithFallback({
  src,
  alt,
  className = '',
  iconSize = 48,
  ...rest
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-2 text-zinc-600 ${className}`}
        role="img"
        aria-label={alt || 'No image available'}
        {...rest}
      >
        <Disc3 size={iconSize} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
