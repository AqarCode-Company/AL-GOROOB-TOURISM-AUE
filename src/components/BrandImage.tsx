import { useState } from 'react';
import { Compass } from 'lucide-react';

interface BrandImageProps {
  src?: string;
  alt: string;
  className?: string;
  label?: string;
}

export function BrandImage({ src, alt, className = '', label }: BrandImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#10243A] via-[#163B55] to-[#527F83] text-white/90 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-8 h-8 text-[#C6A36A] mb-2" strokeWidth={1.5} />
        {label && <span className="text-xs font-medium tracking-wide text-center">{label}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
