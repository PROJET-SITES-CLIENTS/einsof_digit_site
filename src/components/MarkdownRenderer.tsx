import React from 'react';
import { isSafeHttpUrl, slugify } from '../utils/einsof';

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-[#0B0D12]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code key={key++} className="px-1.5 py-0.5 bg-[#F2F2F2] text-[#0B0D12] text-sm">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m && isSafeHttpUrl(m[2])) {
        const external = m[2].startsWith('http');
        nodes.push(
          <a
            key={key++}
            href={m[2]}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#8C6812] underline decoration-[#C89B2B]/60 underline-offset-4 hover:text-[#0B0D12] transition-colors"
          >
            {m[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  const seenIds = new Map<string, number>();

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 2 | 3;
      const clean = headingMatch[2].replace(/[*_`]/g, '').trim();
      const base = slugify(clean) || 'section';
      const count = seenIds.get(base) ?? 0;
      seenIds.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;

      if (level === 2) {
        blocks.push(
          <h2
            key={`h-${i}`}
            id={id}
            className="scroll-mt-28 font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] mt-10 mb-4 leading-snug"
          >
            {renderInline(headingMatch[2])}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={`h-${i}`}
            id={id}
            className="scroll-mt-28 font-serif text-xl font-semibold text-[#0B0D12] mt-7 mb-2.5 leading-snug"
          >
            {renderInline(headingMatch[2])}
          </h3>
        );
      }
      i++;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-8 p-6 bg-[#F5F6F8] border border-[#E5E7EB] font-serif italic text-lg text-[#0B0D12] leading-relaxed"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-5 space-y-2.5 text-[#1E222B] leading-relaxed pl-5 list-disc marker:text-[#C89B2B]">
          {items.map((it, idx) => (
            <li key={idx}>{renderInline(it)}</li>
          ))}
        </ul>
      );
      continue;
    }

    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="my-4 text-base text-[#1E222B] leading-[1.75]">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="max-w-[72ch]">{blocks}</div>;
};
