import { Fragment } from 'react';

interface InlineProseProps {
  text: string;
}

export function InlineProse({ text }: InlineProseProps) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={idx}
              className="rounded border border-neutral-200/90 bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-teal-800 [overflow-wrap:anywhere] dark:border-zinc-700/80 dark:bg-zinc-800/90 dark:text-teal-300"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong
              key={idx}
              className="font-semibold text-neutral-950 dark:text-zinc-50"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}
