import React from "react";

export type TiptapNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: TiptapNode[];
};

function extractPlainText(node: TiptapNode): string {
  if (node.text) return node.text;
  if (!node.content) return "";
  return node.content.map(extractPlainText).join(" ");
}

export function extractTocFromTiptap(doc: TiptapNode | null | undefined): string[] {
  if (!doc?.content) return [];
  const headings: string[] = [];
  for (const node of doc.content) {
    if (node.type === "heading") {
      const text = extractPlainText(node).trim();
      if (text) headings.push(text);
    }
  }
  return headings;
}

export function estimateReadMinutes(doc: TiptapNode | null | undefined): number {
  if (!doc) return 3;
  const words = extractPlainText(doc).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

function renderMarks(
  text: string,
  marks: TiptapNode["marks"],
  key: string
): React.ReactNode {
  let node: React.ReactNode = text;
  for (const mark of marks ?? []) {
    if (mark.type === "bold") {
      node = <strong key={`${key}-b`}>{node}</strong>;
    } else if (mark.type === "italic") {
      node = <em key={`${key}-i`}>{node}</em>;
    } else if (mark.type === "code") {
      node = (
        <code
          key={`${key}-c`}
          className="rounded bg-sh-lavender px-1.5 py-0.5 font-mono text-[13px] text-sh-purple"
        >
          {node}
        </code>
      );
    } else if (mark.type === "link" && typeof mark.attrs?.href === "string") {
      const href = mark.attrs.href;
      const safeHref =
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("/")
          ? href
          : "#";
      node = (
        <a
          key={`${key}-l`}
          href={safeHref}
          target={safeHref.startsWith("http") ? "_blank" : undefined}
          rel={safeHref.startsWith("http") ? "noopener noreferrer" : undefined}
          className="text-sh-purple underline underline-offset-2 hover:text-sh-orange"
        >
          {node}
        </a>
      );
    }
  }
  return node;
}

function getYoutubeEmbedUrl(src: string): string | null {
  try {
    const url = new URL(src);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (url.pathname.startsWith("/embed/")) return src;
    }
  } catch {
    return null;
  }
  return null;
}

export function renderTiptapContent(
  doc: TiptapNode | null | undefined,
  keyPrefix = "tt"
): React.ReactNode {
  if (!doc?.content || doc.content.length === 0) return null;

  return doc.content.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    const children = node.content
      ? node.content.map((child, cIdx) =>
          child.type === "text" && child.text
            ? renderMarks(child.text, child.marks, `${key}-${cIdx}`)
            : renderTiptapContent({ content: [child] }, `${key}-${cIdx}`)
        )
      : null;

    switch (node.type) {
      case "heading": {
        const level = Number(node.attrs?.level ?? 2);
        if (level === 1) {
          return (
            <h2 key={key} className="text-2xl font-bold tracking-tight text-sh-ink pt-2">
              {children}
            </h2>
          );
        }
        if (level === 3) {
          return (
            <h3 key={key} className="text-lg font-bold tracking-tight text-sh-ink pt-1">
              {children}
            </h3>
          );
        }
        return (
          <h2 key={key} className="text-xl font-bold tracking-tight text-sh-ink sm:text-2xl pt-2">
            {children}
          </h2>
        );
      }
      case "paragraph":
        return (
          <p key={key} className="text-base leading-relaxed text-sh-ink">
            {children}
          </p>
        );
      case "bulletList":
        return (
          <ul key={key} className="list-disc space-y-1.5 pl-6 text-base text-sh-ink">
            {children}
          </ul>
        );
      case "orderedList":
        return (
          <ol key={key} className="list-decimal space-y-1.5 pl-6 text-base text-sh-ink">
            {children}
          </ol>
        );
      case "listItem":
        return <li key={key}>{children}</li>;
      case "blockquote":
        return (
          <blockquote
            key={key}
            className="border-l-2 border-sh-purple pl-4 italic text-sh-muted"
          >
            {children}
          </blockquote>
        );
      case "codeBlock":
        return (
          <pre
            key={key}
            className="overflow-x-auto rounded-md bg-sh-dark p-4 font-mono text-xs text-sh-purple-light"
          >
            <code>{extractPlainText(node)}</code>
          </pre>
        );
      case "image":
        if (typeof node.attrs?.src === "string") {
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={key}
              src={node.attrs.src}
              alt={typeof node.attrs.alt === "string" ? node.attrs.alt : ""}
              className="w-full rounded-lg border border-sh-border object-cover"
            />
          );
        }
        return null;
      case "youtube":
        if (typeof node.attrs?.src === "string") {
          const embed = getYoutubeEmbedUrl(node.attrs.src);
          if (embed) {
            return (
              <div key={key} className="aspect-video w-full overflow-hidden rounded-lg border border-sh-border">
                <iframe
                  src={embed}
                  title="YouTube video"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            );
          }
        }
        return null;
      default:
        return children ? <div key={key}>{children}</div> : null;
    }
  });
}
