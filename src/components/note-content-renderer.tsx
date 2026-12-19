import * as React from "react";

interface NoteContentRendererProps {
  content: string;
  headingTag?: "h2" | "h5";
}

type ParsedBlock =
  | { type: "heading"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

function parseNoteBlocks(content: string): ParsedBlock[] {
  const lines = content.trim().split("\n");
  const blocks: ParsedBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i += 1;
      }
      blocks.push({ type: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push({ type: "heading", text: trimmed.slice(4) });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("- ")
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }

  return blocks;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
      return (
        <code
          key={idx}
          translate="no"
          className="px-1.5 py-0.5 rounded-md bg-[var(--color-surface-subtle)] border border-[var(--color-border)] font-mono text-[0.875em] text-[var(--color-ink)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--color-ink)]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length >= 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function NoteContentRenderer({
  content,
  headingTag: Heading = "h2",
}: NoteContentRendererProps) {
  const blocks = parseNoteBlocks(content);

  return (
    <div className="flex flex-col gap-6 text-base text-[var(--color-ink)] leading-relaxed max-w-[54ch]">
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          return (
            <Heading
              key={idx}
              className="font-display text-xl font-semibold tracking-[-0.02em] text-[var(--color-ink)] mt-5 pt-6 border-t border-[var(--color-border)] scroll-mt-24 text-balance"
            >
              {renderInlineMarkdown(block.text)}
            </Heading>
          );
        }

        if (block.type === "code") {
          return (
            <div
              key={idx}
              translate="no"
              className="my-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-2 bg-[var(--color-surface-subtle)] border-b border-[var(--color-border)] text-xs font-mono text-[var(--color-muted)]">
                <span>{block.lang || "source"}</span>
              </div>
              <pre className="p-4 m-0 leading-relaxed font-mono text-xs sm:text-sm text-[var(--color-ink)] overflow-x-auto">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        if (block.type === "list") {
          return (
            <ul
              key={idx}
              className="list-none p-0 m-0 flex flex-col gap-2 text-[var(--color-ink)]"
            >
              {block.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="font-mono text-[var(--color-accent)] select-none shrink-0"
                  >
                    –
                  </span>
                  <span className="min-w-0 leading-relaxed text-pretty">
                    {renderInlineMarkdown(item)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="leading-relaxed text-pretty">
            {renderInlineMarkdown(block.text)}
          </p>
        );
      })}
    </div>
  );
}
