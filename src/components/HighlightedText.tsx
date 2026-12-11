interface HighlightedTextProps {
  text: string;
}

/**
 * Safely renders `[[...]]` markers produced by the backend search engine
 * as highlighted `<mark>` spans without using `dangerouslySetInnerHTML`.
 */
export function HighlightedText({ text }: HighlightedTextProps) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("[[") && part.endsWith("]]")) {
          const inner = part.slice(2, -2);
          return (
            <mark key={index} className="search-hit">
              {inner}
            </mark>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}
