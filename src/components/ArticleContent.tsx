import { parseMarkdownBlocks, type InlineRun } from "@/lib/markdown";

interface ArticleContentProps {
  markdown: string;
}

function renderRuns(runs: InlineRun[]) {
  return runs.map((run, idx) => {
    if (run.type === "strong") {
      return (
        <strong key={idx} className="font-bold text-[var(--color-text-primary)]">
          {run.text}
        </strong>
      );
    }
    if (run.type === "em") {
      return (
        <em key={idx} className="italic">
          {run.text}
        </em>
      );
    }
    if (run.type === "code") {
      return (
        <code
          key={idx}
          className="font-mono-code rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)] px-1.5 py-0.5 text-[0.88em] text-[var(--color-primary-navy)]"
        >
          {run.text}
        </code>
      );
    }
    return <span key={idx}>{run.text}</span>;
  });
}

export function ArticleContent({ markdown }: ArticleContentProps) {
  const blocks = parseMarkdownBlocks(markdown);

  return (
    <div className="space-y-4 text-[16px] leading-[1.7] text-[var(--color-text-primary)]">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={index}
                className="editorial-h2 border-b border-[var(--color-border-subtle)] pt-4 pb-1.5 text-[22px]"
              >
                {renderRuns(block.runs)}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={index}
                className="editorial-h2 pt-2 text-[17.5px]"
              >
                {renderRuns(block.runs)}
              </h3>
            );
          case "blockquote":
            return (
              <blockquote
                key={index}
                className="my-5 border-l-4 border-[var(--color-accent-gold)] bg-[var(--color-breadcrumb-bg)] py-3 pr-4 pl-4 text-[15.5px] italic text-[var(--color-primary-navy)]"
              >
                {renderRuns(block.runs)}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={index} className="list-disc space-y-2 pl-5">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderRuns(item)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="list-decimal space-y-2 pl-5">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderRuns(item)}</li>
                ))}
              </ol>
            );
          case "hr":
            return (
              <hr
                key={index}
                className="my-6 border-0 border-t border-[var(--color-border-subtle)]"
              />
            );
          case "p":
          default:
            return <p key={index}>{renderRuns(block.runs)}</p>;
        }
      })}
    </div>
  );
}
