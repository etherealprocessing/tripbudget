import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders blog markdown with the TripBudget type scale (no external prose plugin). */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2: ({ children }) => (
          <h2 className="mt-10 font-display text-2xl text-brand">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="mt-6 font-display text-xl text-brand">{children}</h3>
        ),
        p: ({ children }) => (
          <p className="mt-4 leading-relaxed text-ink/85">{children}</p>
        ),
        ul: ({ children }) => (
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-ink/85">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-ink/85">{children}</ol>
        ),
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        a: ({ href, children }) => {
          const url = href ?? "#";
          const internal = url.startsWith("/");
          if (internal) {
            return (
              <Link href={url} className="font-medium text-brand underline underline-offset-2 hover:text-jungle-700">
                {children}
              </Link>
            );
          }
          return (
            <a href={url} className="font-medium text-brand underline underline-offset-2" target="_blank" rel="noopener">
              {children}
            </a>
          );
        },
        blockquote: ({ children }) => (
          <blockquote className="mt-5 border-l-4 border-sun bg-card/60 px-4 py-2 italic text-ink/80">
            {children}
          </blockquote>
        ),
        code: ({ children }) => (
          <code className="rounded bg-jungle/5 px-1.5 py-0.5 font-mono text-sm text-brand">
            {children}
          </code>
        ),
        pre: ({ children }) => (
          <pre className="mt-4 overflow-x-auto rounded-xl border border-line bg-jungle-50 p-4 font-mono text-sm text-jungle-800">
            {children}
          </pre>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-ink">{children}</strong>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
