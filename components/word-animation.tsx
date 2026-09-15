interface WordAnimationProps {
  children: string;
  className?: string;
  delay?: number;
}

/** Handles the `WordAnimation` operation. */
export function WordAnimation({
  children,
  className = "",
  delay = 0,
}: WordAnimationProps) {
  const words = children.split(/(\s+)/).filter(Boolean);

  return (
    <span className={`word-animation ${className}`} aria-label={children}>
      {words.map((word, i) => (
        <span
          key={i}
          className="word"
          aria-hidden="true"
          style={{ animationDelay: `${delay + i * 100}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
