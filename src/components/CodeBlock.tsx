import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language, title }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Helper to split code and comment on a line
  const splitLineAndComment = (line: string, lang: string) => {
    let commentChar = '//';
    if (lang === 'nginx' || lang === 'squid' || lang === 'bash') {
      commentChar = '#';
    } else {
      if (line.includes('//')) {
        commentChar = '//';
      } else if (line.includes('#')) {
        commentChar = '#';
      }
    }

    // Find first occurrence of commentChar that is not in a string literal
    let inDoubleQuote = false;
    let inSingleQuote = false;
    let inBacktick = false;
    let commentIndex = -1;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' && !inSingleQuote && !inBacktick) {
        if (i === 0 || line[i - 1] !== '\\') {
          inDoubleQuote = !inDoubleQuote;
        }
      } else if (char === "'" && !inDoubleQuote && !inBacktick) {
        if (i === 0 || line[i - 1] !== '\\') {
          inSingleQuote = !inSingleQuote;
        }
      } else if (char === '`' && !inDoubleQuote && !inSingleQuote) {
        inBacktick = !inBacktick;
      }

      if (!inDoubleQuote && !inSingleQuote && !inBacktick) {
        if (line.substring(i, i + commentChar.length) === commentChar) {
          commentIndex = i;
          break;
        }
      }
    }

    if (commentIndex === -1) {
      return { codePart: line, commentPart: '' };
    }

    return {
      codePart: line.slice(0, commentIndex),
      commentPart: line.slice(commentIndex)
    };
  };

  // Basic lightweight custom syntax highlighter to keep the app ultra-responsive
  // and maintain pristine visual appearance without external heavy syntax dependencies.
  const highlightCode = (rawCode: string, lang: string) => {
    const lines = rawCode.split('\n');
    return lines.map((line, i) => {
      const { codePart, commentPart } = splitLineAndComment(line, lang);

      let highlightedCodePart: React.ReactNode = <span>{codePart}</span>;

      if ((lang === 'go' || lang === 'nginx' || lang === 'squid' || lang === 'bash') && codePart.trim() !== '') {
        const words = codePart.split(/(\s+|\(|\)|\{|\}|\[|\]|;|,|:)/);
        const highlightedWords = words.map((word, wIdx) => {
          // Go Keywords
          const keywords = [
            'package', 'import', 'func', 'type', 'struct', 'return', 'if', 'else', 'for',
            'range', 'go', 'select', 'chan', 'var', 'const', 'map', 'nil', 'error', 'interface',
            'http', 'net', 'url', 'crypto', 'tls', 'panic', 'defer', 'upstream', 'server', 'location',
            'proxy_pass', 'http_access', 'acl', 'auth_param', 'sudo', 'apt-get', 'systemctl', 'ufw'
          ];
          
          const types = ['string', 'int', 'error', 'bool', 'time.Duration', 'ResponseWriter', 'Request'];
          
          if (keywords.includes(word.trim())) {
            return (
              <span key={wIdx} className="text-pink-400 font-medium">
                {word}
              </span>
            );
          }
          if (types.includes(word.trim())) {
            return (
              <span key={wIdx} className="text-cyan-400 font-medium">
                {word}
              </span>
            );
          }
          if (word.startsWith('"') && word.endsWith('"')) {
            return (
              <span key={wIdx} className="text-amber-300">
                {word}
              </span>
            );
          }
          if (word.startsWith('`') && word.endsWith('`')) {
            return (
              <span key={wIdx} className="text-amber-300">
                {word}
              </span>
            );
          }
          if (!isNaN(Number(word.trim())) && word.trim() !== '') {
            return (
              <span key={wIdx} className="text-purple-400">
                {word}
              </span>
            );
          }
          return <span key={wIdx}>{word}</span>;
        });
        highlightedCodePart = <>{highlightedWords}</>;
      }

      const lineElem = (
        <span key={i} className="block font-mono">
          {highlightedCodePart}
          {commentPart && (
            <span className="text-emerald-500 font-mono">
              {commentPart}
            </span>
          )}
        </span>
      );

      return (
        <div key={i} className="table-row">
          <span className="table-cell text-slate-500 text-right pr-4 select-none text-xs w-8 border-r border-slate-800 font-mono">
            {i + 1}
          </span>
          <span className="table-cell pl-4 font-mono whitespace-pre text-slate-200">
            {lineElem}
          </span>
        </div>
      );
    });
  };

  return (
    <div className="my-6 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500 block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500 block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500 block"></span>
          </div>
          {title && (
            <span className="ml-2 text-xs font-mono font-medium text-slate-400">
              {title}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase tracking-widest">
            {language}
          </span>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200 focus:outline-none"
            title="Copy Code"
            id={`copy-btn-${title?.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Code Container */}
      <div className="p-4 overflow-x-auto bg-slate-950/70 text-sm leading-relaxed max-h-[500px] overflow-y-auto">
        <div className="table w-full border-collapse">
          {highlightCode(code, language)}
        </div>
      </div>
    </div>
  );
};
