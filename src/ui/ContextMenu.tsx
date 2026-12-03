import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Action } from "./controls";
import "./contextMenu.css";

export type ContextMenuProps = {
  x: number;
  y: number;
  anchor: HTMLElement;
  label: string;
  close: () => void;
  children: ReactNode;
};

/** Pointer-position menu. Contents compose shared actions and form controls. */
export function ContextMenu({
  x,
  y,
  anchor,
  label,
  close,
  children,
}: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null),
    closeRef = useRef(close);
  closeRef.current = close;
  const [position, setPosition] = useState({ left: x, top: y });
  const container =
    anchor.closest<HTMLElement>(".dialog-content, .drawer-content") ||
    document.body;
  useLayoutEffect(() => {
    const element = ref.current!;
    const bounds =
      container === document.body
        ? {
            left: 0,
            top: 0,
            right: window.innerWidth,
            bottom: window.innerHeight,
          }
        : container.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    setPosition({
      left:
        Math.max(bounds.left + 8, Math.min(x, bounds.right - rect.width - 8)) -
        (container === document.body
          ? 0
          : bounds.left - container.scrollLeft + container.clientLeft),
      top:
        Math.max(bounds.top + 8, Math.min(y, bounds.bottom - rect.height - 8)) -
        (container === document.body
          ? 0
          : bounds.top - container.scrollTop + container.clientTop),
    });
    // Focus before the positioned render must not scroll an offscreen menu
    // into view and trigger its own external-scroll dismissal.
    element
      .querySelector<HTMLElement>("[role=menuitem]:not(:disabled)")
      ?.focus({ preventScroll: true });
    const dismiss = (event: PointerEvent) => {
      if (!element.contains(event.target as Node)) closeRef.current();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closeRef.current();
      anchor.focus();
    };
    const reposition = () => {
      closeRef.current();
    };
    document.addEventListener("pointerdown", dismiss);
    window.addEventListener("keydown", escape, true);
    window.addEventListener("resize", reposition);
    const scroll = (event: Event) => {
      if (!(event.target instanceof Node) || !element.contains(event.target))
        reposition();
    };
    window.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [x, y, anchor, container]);
  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      className="ui-context-menu"
      style={{
        ...position,
        position: container === document.body ? "fixed" : "absolute",
      }}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).matches("input,textarea,select"))
          return;
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
          return;
        event.preventDefault();
        const items = Array.from(
          ref.current!.querySelectorAll<HTMLElement>(
            "[role=menuitem]:not(:disabled)",
          ),
        );
        const current = items.indexOf(document.activeElement as HTMLElement);
        const index =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : (current +
                  (event.key === "ArrowDown" ? 1 : -1) +
                  items.length) %
                items.length;
        items[index]?.focus();
      }}
    >
      {children}
    </div>,
    container,
  );
}

export function ContextMenuItem({
  children,
  icon,
  shortcut,
  danger,
  disabled,
  onSelect,
}: {
  children: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <Action
      type="button"
      role="menuitem"
      className={`ui-context-menu-item${danger ? " danger" : ""}`}
      disabled={disabled}
      onClick={onSelect}
    >
      {icon}
      <span>{children}</span>
      {shortcut && <kbd>{shortcut}</kbd>}
    </Action>
  );
}

export function ContextMenuSeparator() {
  return <div className="ui-context-menu-separator" role="separator" />;
}
