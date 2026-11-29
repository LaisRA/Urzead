import { useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  title: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  draggable?: boolean;
}

/**
 * Gera um atributo srcset responsivo padrão (360w, 640w, 960w) quando um
 * srcSet customizado não é informado, permitindo que navegadores selecionem
 * o tamanho ideal conforme a largura e densidade de tela do dispositivo.
 */
function montarSrcSetPadrao(src: string): string | undefined {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) {
    return undefined;
  }
  const sep = src.includes('?') ? '&' : '?';
  return `${src}${sep}w=360 360w, ${src}${sep}w=640 640w, ${src}${sep}w=960 960w`;
}

export function ImageWithFallback({
  src,
  srcSet,
  sizes,
  alt,
  title,
  className = '',
  loading = 'lazy',
  draggable = false,
}: ImageWithFallbackProps) {
  const [srcSetFailed, setSrcSetFailed] = useState(false);
  const [hasError, setHasError] = useState(false);

  const resolvedSrcSet = srcSetFailed ? undefined : (srcSet ?? (sizes ? montarSrcSetPadrao(src) : undefined));

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E8EEF9] via-[#F5F6FA] to-[#DCE5F7] p-6 text-center dark:from-[#16213A] dark:via-[#111829] dark:to-[#1C2A48] ${className}`}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border-0 bg-white/85 text-[#122352] shadow-md dark:bg-[#131A2C] dark:text-[#8DA9E0]">
          <i className="bi bi-stars text-lg" aria-hidden="true" />
        </div>
        <p className="font-serif text-base font-medium text-[#122352] dark:text-[#E2E8F0]">
          {title}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Fotografia editorial
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={resolvedSrcSet}
      sizes={resolvedSrcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => {
        if (resolvedSrcSet && !srcSetFailed) {
          setSrcSetFailed(true);
        } else {
          setHasError(true);
        }
      }}
      className={className}
    />
  );
}
