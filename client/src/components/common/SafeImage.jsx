import { useEffect, useState } from 'react';

// Never shows a broken-image icon: falls back to a branded block if the URL is missing or fails.
export default function SafeImage({ src, alt, className = '', ...props }) {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);

  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`flex items-center justify-center bg-sand font-display text-lg text-stone ${className}`}>
        Oak &amp; Form
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} {...props} />;
}