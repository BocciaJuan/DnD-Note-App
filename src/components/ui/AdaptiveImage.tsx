import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';

interface AdaptiveImageProps {
  src: string;
  alt: string;
  maxHeight?: string;       // Tailwind max-h class (e.g., 'max-h-[400px]')
  containerClass?: string;  // Extra classes for the outer container
  imgClass?: string;        // Extra classes for the img element
  fallbackIcon?: React.ReactNode;
  rounded?: string;         // e.g., 'rounded-lg'
  onClick?: () => void;
}

type AspectMode = 'portrait' | 'landscape' | 'square';

/**
 * AdaptiveImage -- Componente que ajusta el display de la imagen
 * segun sus dimensiones naturales, evitando recortes innecesarios.
 *
 * - Portrait  (ratio < 0.75): object-contain, max-w-[70%] centrado, altura natural
 * - Landscape (ratio > 1.35): object-contain, w-full, preserva aspecto natural
 * - Square-ish (0.75-1.35):  object-cover clasico
 *
 * El contenedor usa flex para centrarse y deja que la imagen dicte
 * su propia altura (hasta maxHeight). Fondo sutil slate-900/40 en
 * modo contain para que areas transparentes luzcan bien.
 *
 * Incluye transicion suave de opacidad al cargar.
 */
export default function AdaptiveImage({
  src,
  alt,
  maxHeight = 'max-h-[400px]',
  containerClass = '',
  imgClass = '',
  fallbackIcon,
  rounded = 'rounded-lg',
  onClick,
}: AdaptiveImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [aspectMode, setAspectMode] = useState<AspectMode>('square');

  const handleLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const ratio = img.naturalWidth / img.naturalHeight;

    if (ratio < 0.75) {
      setAspectMode('portrait');
    } else if (ratio > 1.35) {
      setAspectMode('landscape');
    } else {
      setAspectMode('square');
    }
    setLoaded(true);
  }, []);

  const handleError = useCallback(() => {
    setError(true);
    setLoaded(true);
  }, []);

  if (error || !src) {
    if (fallbackIcon) {
      return (
        <div
          className={`flex items-center justify-center bg-slate-800/60 ${maxHeight} w-full ${rounded} ${containerClass}`}
          onClick={onClick}
        >
          {fallbackIcon}
        </div>
      );
    }
    return null;
  }

  // Container: flex-based centering, does NOT force h-full.
  // maxHeight caps the overall size; the image determines actual height.
  const containerClasses = [
    'relative overflow-hidden',
    'flex items-center justify-center',
    maxHeight,
    'w-full',
    // Subtle background visible behind contain-mode images / transparent areas
    aspectMode !== 'square' ? 'bg-slate-900/40' : '',
    rounded,
    containerClass,
  ].filter(Boolean).join(' ');

  // Image classes per mode:
  //  - portrait:  constrain width so tall images don't stretch wide, center horizontally
  //  - landscape: full width, contain preserves ratio, no wasted vertical stretch
  //  - square:    classic cover fill
  const imgClasses = (() => {
    switch (aspectMode) {
      case 'portrait':
        return `max-w-[70%] mx-auto ${maxHeight} object-contain`;
      case 'landscape':
        return `w-full ${maxHeight} object-contain`;
      case 'square':
      default:
        return 'w-full h-full object-cover';
    }
  })();

  return (
    <div className={containerClasses} onClick={onClick}>
      <motion.img
        src={src}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        initial={{ opacity: 0 }}
        animate={{ opacity: loaded ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className={`${imgClasses} ${rounded} ${imgClass}`}
        draggable={false}
      />
    </div>
  );
}
