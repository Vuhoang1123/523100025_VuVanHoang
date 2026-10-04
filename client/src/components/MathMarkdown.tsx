'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import katex from 'katex';

interface MathMarkdownProps {
  content: string;
  className?: string;
}

/**
 * Preprocesses Markdown text to wrap LaTeX math equations so ReactMarkdown
 * can route them to KaTeX rendering without relying on unstable ESM rehype plugins.
 */
function preprocessLatex(text: string): string {
  if (!text) return '';
  let res = text;

  // 1. Normalize LaTeX block delimiters: \[ ... \] -> $$ ... $$
  res = res.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$ $1 $$$$');

  // 2. Normalize LaTeX inline delimiters: \( ... \) -> $ ... $
  res = res.replace(/\\\(([\s\S]*?)\\\)/g, '$$ $1 $$');

  // 3. Convert $$ ... $$ to ```math ... ``` block
  res = res.replace(/\$\$([\s\S]*?)\$\$/g, (_match, math) => {
    return `\n\n\`\`\`math\n${math.trim()}\n\`\`\`\n\n`;
  });

  // 4. Convert inline $ ... $ to `math:...`
  res = res.replace(/(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)/g, (_match, math) => {
    return `\`math:${math.trim()}\``;
  });

  return res;
}

export default function MathMarkdown({ content, className = '' }: MathMarkdownProps) {
  const processed = preprocessLatex(content);

  return (
    <div className={`markdown-body ${className}`}>
      <ReactMarkdown
        components={{
          code({ className: codeClass, children, ...props }) {
            const match = /language-(\w+)/.exec(codeClass || '');
            const raw = String(children).replace(/\n$/, '');

            // Block math rendering
            if (match && match[1] === 'math') {
              try {
                const html = katex.renderToString(raw, {
                  displayMode: true,
                  throwOnError: false,
                });
                return (
                  <div
                    className="katex-display my-3 overflow-x-auto py-1 text-center"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                );
              } catch {
                return <code>{raw}</code>;
              }
            }

            // Inline math rendering
            if (raw.startsWith('math:')) {
              const formula = raw.slice(5);
              try {
                const html = katex.renderToString(formula, {
                  displayMode: false,
                  throwOnError: false,
                });
                return (
                  <span
                    className="katex-inline inline-block px-1 align-baseline"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                );
              } catch {
                return <code>{formula}</code>;
              }
            }

            return (
              <code className={codeClass} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}

