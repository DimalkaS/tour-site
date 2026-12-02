interface SplitCharsProps {
  text: string
  className?: string
}

/**
 * Splits a line into per-character spans (.char) for staggered reveals.
 * Screen readers get the intact string; words never break mid-word.
 */
export function SplitChars({ text, className = '' }: SplitCharsProps) {
  const words = text.split(' ')
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="inline-block whitespace-nowrap">
              {[...w].map((c, ci) => (
                <span key={ci} className="char inline-block">
                  {c}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  )
}
