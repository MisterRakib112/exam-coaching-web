import katex from "katex";
import type { ElementType } from "react";
import { cx } from "@/lib/cx";

/** `$$…$$` (display) or `$…$` (inline). */
const MATH = /(\$\$[^$]+\$\$|\$[^$]+\$)/g;

function render(tex: string, displayMode: boolean) {
  return katex.renderToString(tex, {
    throwOnError: false,
    displayMode,
    output: "htmlAndMathml",
    // KaTeX's default error colour is red; red is reserved for "live".
    errorColor: "#1e2230",
  });
}

/**
 * Bangla or English text with KaTeX math between `$…$`. Works in Server
 * and Client Components. Bad LaTeX is shown as plain ink text instead of
 * crashing the page.
 */
export function MathText({
  text,
  as: Tag = "span",
  className,
}: {
  text: string;
  as?: ElementType;
  className?: string;
}) {
  const parts = text.split(MATH).filter((p) => p !== "");
  return (
    <Tag className={cx("math-text", className)}>
      {parts.map((part, i) => {
        if (part.length > 4 && part.startsWith("$$") && part.endsWith("$$")) {
          return (
            <span
              key={i}
              className="block overflow-x-auto py-1"
              dangerouslySetInnerHTML={{ __html: render(part.slice(2, -2), true) }}
            />
          );
        }
        if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) {
          return <span key={i} dangerouslySetInnerHTML={{ __html: render(part.slice(1, -1), false) }} />;
        }
        return <span key={i}>{part}</span>;
      })}
    </Tag>
  );
}
