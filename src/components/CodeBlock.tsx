import { Fragment, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  label: string;
  language: string;
  code: string;
  caption?: string;
}

const KEYWORD_SET = new Set([
  'public', 'private', 'protected', 'class', 'interface', 'record', 'sealed', 'permits',
  'extends', 'implements', 'final', 'static', 'void', 'return', 'new', 'throw', 'throws',
  'try', 'catch', 'finally', 'if', 'else', 'switch', 'case', 'default', 'var', 'val', 'fun',
  'suspend', 'inline', 'reified', 'override', 'object', 'import', 'package', 'async', 'await',
  'export', 'function', 'const', 'let', 'true', 'false', 'null', 'this', 'super', 'when', 'is',
  'SELECT', 'FROM', 'WHERE', 'ORDER', 'BY', 'LIMIT', 'OFFSET', 'INSERT', 'INTO', 'UPDATE',
  'SET', 'DELETE', 'CREATE', 'INDEX', 'CONCURRENTLY', 'ON', 'USING', 'INCLUDE', 'WITH',
  'FOR', 'SKIP', 'LOCKED', 'RETURNING', 'LEFT', 'JOIN', 'AND', 'OR', 'IN', 'AS', 'ASC', 'DESC',
  'EXPLAIN', 'ANALYZE', 'BUFFERS', 'ALTER', 'SYSTEM', 'BEGIN', 'ROLLBACK', 'COMMIT', 'DISTINCT',
  'select', 'from', 'where', 'order', 'by', 'as', 'desc', 'asc', 'and', 'or', 'in',
]);

function renderHighlightedLine(line: string, language: string) {
  const trimmed = line.trim();
  const isSql = language.toLowerCase() === 'sql';
  const isYaml = language.toLowerCase() === 'yaml';

  if (
    trimmed.startsWith('//') ||
    (isSql && trimmed.startsWith('--')) ||
    (isYaml && trimmed.startsWith('#'))
  ) {
    return <span className="text-zinc-500 italic">{line}</span>;
  }

  let codePart = line;
  let commentPart = '';
  const commentToken = isSql ? '--' : isYaml ? '#' : '//';
  const commentIdx = line.indexOf(commentToken);
  if (commentIdx >= 0) {
    const before = line.slice(0, commentIdx);
    const isUrl = commentToken === '//' && before.endsWith(':');
    if (!isUrl) {
      codePart = before;
      commentPart = line.slice(commentIdx);
    }
  }

  if (isYaml) {
    const colonIdx = codePart.indexOf(':');
    if (colonIdx > 0) {
      const key = codePart.slice(0, colonIdx);
      const rest = codePart.slice(colonIdx);
      return (
        <>
          <span className="text-teal-300">{key}</span>
          <span className="text-zinc-200">{rest}</span>
          {commentPart && <span className="text-zinc-500 italic">{commentPart}</span>}
        </>
      );
    }
  }

  const tokenRegex = /(@[A-Za-z_]\w*|"[^"]*"|'[^']*'|\b[A-Za-z_]\w*\b|\b\d+(?:_\d+)*L?\b)/g;
  const parts = codePart.split(tokenRegex);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('@')) {
          return (
            <span key={idx} className="text-amber-300 font-medium">
              {part}
            </span>
          );
        }
        if (
          (part.startsWith('"') && part.endsWith('"')) ||
          (part.startsWith("'") && part.endsWith("'"))
        ) {
          return (
            <span key={idx} className="text-emerald-300">
              {part}
            </span>
          );
        }
        if (KEYWORD_SET.has(part)) {
          return (
            <span key={idx} className="text-teal-300 font-medium">
              {part}
            </span>
          );
        }
        if (/^\d+(?:_\d+)*L?$/.test(part)) {
          return (
            <span key={idx} className="text-cyan-300">
              {part}
            </span>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
      {commentPart && <span className="text-zinc-500 italic">{commentPart}</span>}
    </>
  );
}

export function CodeBlock({ label, language, code, caption }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lines = code.split('\n');

  return (
    <div className="space-y-2.5">
      {caption && (
        <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-zinc-400 leading-relaxed">
          {caption}
        </p>
      )}
      <div className="rounded-md border border-zinc-800 bg-[#111317] text-zinc-100 overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 bg-[#171A21] px-4 py-2">
          <div className="flex items-center gap-2 text-xs text-zinc-300 min-w-0">
            <span className="font-mono font-medium text-zinc-100 truncate">{label}</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span className="font-mono text-zinc-400">{language}</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${label}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800/90 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 whitespace-nowrap shrink-0 transition-all duration-150"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
        <div className="overflow-x-auto p-4 text-[13px] leading-6 font-mono">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-zinc-800/35">
                  <td className="select-none pr-4 text-right text-zinc-600 tabular-nums w-8 align-top">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-zinc-100">
                    {line ? renderHighlightedLine(line, language) : ' '}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
