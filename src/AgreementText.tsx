import type { ReactNode } from "react";
import type { components } from "./api.generated";
import type { HostedLocale } from "./HostedLocale";

type Agreement = components["schemas"]["Agreement"];
type Variant = components["schemas"]["AgreementCopy"];

export function agreementText(agreement: Agreement, locale: HostedLocale | "default"): Variant {
  return (locale !== "default" && agreement.translations?.[locale]) || agreement;
}

function secureLink(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

function inline(value: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const format = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)\]\(([^\s()]+)\)/g;
  let end = 0;
  for (const match of value.matchAll(format)) {
    const [original, bold, italic, text, url] = match;
    const index = match.index;
    parts.push(value.slice(end, index));
    if (bold) parts.push(<strong key={index}>{bold}</strong>);
    else if (italic) parts.push(<em key={index}>{italic}</em>);
    else {
      const link = secureLink(url);
      parts.push(link ? <a key={index} href={link} target="_blank" rel="noreferrer">{text}</a> : original);
    }
    end = index + original.length;
  }
  parts.push(value.slice(end));
  return parts;
}

export function AgreementText({ value, linkLabel = "打开协议原文" }: { value: Variant; linkLabel?: string }) {
  const paragraphs = value.content?.trim().split(/\r?\n\s*\r?\n/).filter(Boolean) || [];
  const url = value.url && secureLink(value.url);
  return (
    <div className="agreement-text">
      {paragraphs.map((block, index) => {
        const lines = block.split(/\r?\n/);
        if (lines.every((line) => /^[-*] /.test(line))) {
          return <ul key={index}>{lines.map((line, i) => <li key={i}>{inline(line.slice(2))}</li>)}</ul>;
        }
        if (lines.every((line) => /^\d+\. /.test(line))) {
          return <ol key={index}>{lines.map((line, i) => <li key={i}>{inline(line.replace(/^\d+\. /, ""))}</li>)}</ol>;
        }
        return <div key={index}>{lines.map((line, i) => {
          const heading = line.match(/^#{1,3} (.+)$/);
          return heading ? <h3 key={i}>{inline(heading[1])}</h3> : <p key={i}>{inline(line)}</p>;
        })}</div>;
      })}
      {url && <a href={url} target="_blank" rel="noreferrer">{linkLabel}</a>}
    </div>
  );
}
