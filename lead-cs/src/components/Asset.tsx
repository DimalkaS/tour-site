import { useState } from 'react'
import { assetUrl, type AssetName } from '../config/assets'

interface AssetProps {
  name: AssetName
  /** Meaningful alt text. Omit for purely decorative layers. */
  alt?: string
  className?: string
  /** Load immediately (first viewport only). */
  eager?: boolean
}

/**
 * Transparent illustration layer. Always object-contain, never stretched,
 * never boxed. If the file is missing it degrades to a soft gold sigil
 * instead of a broken-image icon.
 */
export function Asset({ name, alt, className = '', eager = false }: AssetProps) {
  const [failed, setFailed] = useState(false)
  const decorative = !alt

  if (failed) {
    return (
      <span
        className={`asset-fallback ${className}`}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : alt}
        aria-hidden={decorative || undefined}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l10 18H2z" opacity=".55" />
        </svg>
      </span>
    )
  }

  return (
    <img
      src={assetUrl(name)}
      alt={alt ?? ''}
      aria-hidden={decorative || undefined}
      className={`asset ${className}`}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  )
}
