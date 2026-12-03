import { forwardRef, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode, type TextareaHTMLAttributes } from "react";
import { TextArea } from "./controls";
import "./codeEditor.css";

/** Small, literal HTML/template tokenizer. Tokens are always rendered as text. */
export function highlightTemplateCode(value: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const tokens = /<!--[\s\S]*?-->|\{\{[a-zA-Z_][\w]*\}\}|<\/?[a-zA-Z][\w:-]*|\/?>|[\w:-]+(?=\s*=)|"[^"\n]*"|'[^'\n]*'|&(?:#x?[\da-fA-F]+|[a-zA-Z]+);/g;
  let end = 0;
  for (const match of value.matchAll(tokens)) {
    if (match.index! > end) parts.push(value.slice(end, match.index));
    const token = match[0];
    const kind = token.startsWith("<!--") ? "comment" : token.startsWith("{{") ? "variable"
      : /^["']/.test(token) ? "string" : token.startsWith("<") || /^(?:\/?>)$/.test(token) ? "tag" : "attribute";
    if (kind === "string" && token.includes("{{")) {
      const pieces = token.split(/(\{\{[a-zA-Z_][\w]*\}\})/g);
      parts.push(<span key={match.index} className="ui-code-string">{pieces.map((part, index) => part.startsWith("{{")
        ? <span key={index} className="ui-code-variable">{part}</span> : part)}</span>);
    } else parts.push(<span key={match.index} className={`ui-code-${kind}`}>{token}</span>);
    end = match.index! + token.length;
  }
  if (end < value.length) parts.push(value.slice(end));
  return parts;
}

export function indentTemplateCode(value: string, start: number, end: number, outdent: boolean) {
  if (!outdent && start === end) {
    return { value: value.slice(0, start) + "  " + value.slice(end), start: start + 2, end: start + 2 };
  }
  const first = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  const block = value.slice(first, end);
  let delta = 0, firstDelta = 0;
  const next = block.split("\n").map((line, index, lines) => {
    if (index === lines.length - 1 && !line && end > start) return line;
    const shift = outdent ? -(line.match(/^ {1,2}/)?.[0].length || 0) : 2;
    if (!index) firstDelta = shift;
    delta += shift;
    return outdent ? line.slice(-shift) : "  " + line;
  }).join("\n");
  return { value: value.slice(0, first) + next + value.slice(end), start: Math.max(first, start + firstDelta), end: end + delta };
}

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
};

export const CodeEditor = forwardRef<HTMLTextAreaElement, Props>(function CodeEditor({
  value, onValueChange, rows = 14, className, disabled, readOnly, maxLength, onScroll, onKeyDown,
  "aria-describedby": describedBy, ...props
}, forwardedRef) {
  const id = useId();
  const textarea = useRef<HTMLTextAreaElement | null>(null);
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [tabNavigation, setTabNavigation] = useState(false);
  const highlighted = useMemo(() => highlightTemplateCode(value), [value]);
  const lines = value.split("\n").length;
  return <div className={`ui-code-editor${disabled ? " ui-code-disabled" : ""}${className ? ` ${className}` : ""}`}>
    <div className="ui-code-surface" style={{ "--code-rows": Math.max(3, Math.min(rows, 40)) } as CSSProperties}>
      <div className="ui-code-gutter" aria-hidden="true">
        <div style={{ transform: `translateY(${-scroll.top}px)` }}>{Array.from({ length: lines }, (_, index) => <div key={index}>{index + 1}</div>)}</div>
      </div>
      <div className="ui-code-content">
        <pre className="ui-code-highlight" aria-hidden="true" style={{ transform: `translate(${-scroll.left}px, ${-scroll.top}px)` }}>
          {highlighted}{"\n"}
        </pre>
        <TextArea {...props} ref={(element) => {
          textarea.current = element;
          if (typeof forwardedRef === "function") forwardedRef(element);
          else if (forwardedRef) forwardedRef.current = element;
        }} className="ui-code-textarea" value={value} rows={rows} disabled={disabled} readOnly={readOnly}
          maxLength={maxLength} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off"
          aria-describedby={[describedBy, `${id}-hint`].filter(Boolean).join(" ")}
          onChange={(event) => onValueChange(event.target.value)} onScroll={(event) => {
            setScroll({ top: event.currentTarget.scrollTop, left: event.currentTarget.scrollLeft });
            onScroll?.(event);
          }} onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing) return;
            if (event.ctrlKey && event.key.toLowerCase() === "m") {
              event.preventDefault(); setTabNavigation((enabled) => !enabled); return;
            }
            if (event.key !== "Tab" || tabNavigation || disabled || readOnly || event.ctrlKey || event.metaKey || event.altKey) return;
            event.preventDefault();
            const element = event.currentTarget;
            const next = indentTemplateCode(value, element.selectionStart, element.selectionEnd, event.shiftKey);
            if (maxLength && next.value.length > maxLength) return;
            onValueChange(next.value);
            requestAnimationFrame(() => {
              textarea.current?.setSelectionRange(next.start, next.end);
            });
          }} />
      </div>
    </div>
    <small id={`${id}-hint`} className="ui-code-hint">{tabNavigation ? "Tab 导航已开启" : "Tab 缩进，Shift+Tab 减少缩进"} · Ctrl+M 切换 Tab 导航</small>
  </div>;
});
