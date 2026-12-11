export type InlineRun =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  | { type: "code"; text: string };

export type MarkdownBlock =
  | { type: "h2"; runs: InlineRun[] }
  | { type: "h3"; runs: InlineRun[] }
  | { type: "p"; runs: InlineRun[] }
  | { type: "blockquote"; runs: InlineRun[] }
  | { type: "ul"; items: InlineRun[][] }
  | { type: "ol"; items: InlineRun[][] }
  | { type: "hr" };

export function parseInlineMarkdown(text: string): InlineRun[] {
  const runs: InlineRun[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;

  for (const match of text.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      runs.push({ type: "text", text: text.slice(lastIndex, idx) });
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      runs.push({ type: "strong", text: token.slice(2, -2) });
    } else if (token.startsWith("*") && token.endsWith("*")) {
      runs.push({ type: "em", text: token.slice(1, -1) });
    } else if (token.startsWith("`") && token.endsWith("`")) {
      runs.push({ type: "code", text: token.slice(1, -1) });
    } else {
      runs.push({ type: "text", text: token });
    }
    lastIndex = idx + token.length;
  }

  if (lastIndex < text.length) {
    runs.push({ type: "text", text: text.slice(lastIndex) });
  }

  return runs.length > 0 ? runs : [{ type: "text", text }];
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    if (line === "---" || line === "***") {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", runs: parseInlineMarkdown(line.slice(4).trim()) });
      i += 1;
      continue;
    }

    if (line.startsWith("## ") || line.startsWith("# ")) {
      const content = line.replace(/^#{1,2}\s+/, "").trim();
      blocks.push({ type: "h2", runs: parseInlineMarkdown(content) });
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({
        type: "blockquote",
        runs: parseInlineMarkdown(quoteLines.join(" ")),
      });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: InlineRun[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(
          parseInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, "")),
        );
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: InlineRun[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          parseInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, "")),
        );
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur === "---" ||
        cur === "***" ||
        cur.startsWith("#") ||
        cur.startsWith("> ") ||
        /^[-*]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    blocks.push({
      type: "p",
      runs: parseInlineMarkdown(paraLines.join(" ")),
    });
  }

  return blocks;
}
