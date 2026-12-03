import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { IconButton } from "./controls";

export function Popover({
  anchor,
  title,
  width = 320,
  close,
  children,
  className = "",
  dismissOnOutside = true,
  showHeader = true,
}: {
  anchor: HTMLElement;
  title: string;
  width?: number;
  close: () => void;
  children: ReactNode;
  className?: string;
  dismissOnOutside?: boolean;
  showHeader?: boolean;
}) {
  const container =
    anchor.closest<HTMLElement>(".dialog-content, .drawer-content") ||
    document.body;
  const inModal = container !== document.body;
  const ref = useRef<HTMLDivElement>(null),
    [position, setPosition] = useState({
      left: 8,
      top: 70,
      maxHeight: 600,
      width,
    });
  const closeRef = useRef(close);
  closeRef.current = close;
  const dismissRef = useRef(dismissOnOutside);
  dismissRef.current = dismissOnOutside;
  useLayoutEffect(() => {
    const place = () => {
      const rect = anchor.getBoundingClientRect(),
        bounds = inModal ? container.getBoundingClientRect() : null;
      const leftEdge = Math.max(0, bounds?.left || 0),
        rightEdge = Math.min(
          window.innerWidth,
          bounds?.right || window.innerWidth,
        );
      const topEdge = Math.max(0, bounds?.top || 0),
        bottomEdge = Math.min(
          window.innerHeight,
          bounds?.bottom || window.innerHeight,
        );
      const popupWidth = Math.max(
        0,
        Math.min(width, rightEdge - leftEdge - 16),
      );
      const popupHeight = Math.min(
        ref.current?.offsetHeight || 240,
        bottomEdge - topEdge - 16,
      );
      const top = Math.max(
        topEdge + 8,
        Math.min(
          rect.bottom + 6 + popupHeight <= bottomEdge - 8
            ? rect.bottom + 6
            : rect.top - popupHeight - 6,
          bottomEdge - popupHeight - 8,
        ),
      );
      const left = Math.max(
        leftEdge + 8,
        Math.min(rect.left, rightEdge - popupWidth - 8),
      );
      setPosition({
        left:
          left -
          (bounds?.left || 0) +
          (inModal ? container.scrollLeft - container.clientLeft : 0),
        top:
          top -
          (bounds?.top || 0) +
          (inModal ? container.scrollTop - container.clientTop : 0),
        maxHeight: bottomEdge - top - 8,
        width: popupWidth,
      });
    };
    place();
    const outside = (e: PointerEvent) => {
      const dialogs = document.querySelectorAll(
          ".dialog-content, .drawer-content",
        ),
        topDialog = dialogs.item(dialogs.length - 1);
      if (
        topDialog &&
        topDialog !== container &&
        !topDialog.contains(ref.current)
      )
        return;
      if (
        dismissRef.current &&
        !ref.current?.contains(e.target as Node) &&
        !anchor.contains(e.target as Node)
      ) {
        closeRef.current();
        if (!showHeader) anchor.focus({ preventScroll: true });
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const popovers = document.querySelectorAll(".worksheet-popover"),
        dialogs = document.querySelectorAll(".dialog-content, .drawer-content");
      const topDialog = dialogs.item(dialogs.length - 1);
      if (
        popovers.item(popovers.length - 1) !== ref.current ||
        (topDialog && !topDialog.contains(ref.current))
      )
        return;
      // Capture before Radix handles Escape on the enclosing modal.
      e.preventDefault();
      e.stopPropagation();
      closeRef.current();
      anchor.focus();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape, true);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    ref.current
      ?.querySelector<HTMLElement>(
        "input:not(:disabled),textarea:not(:disabled),select:not(:disabled),button:not(:disabled)",
      )
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, width, container, inModal, showHeader]);
  return createPortal(
    <div
      className={`worksheet-popover ${className}`}
      ref={ref}
      role="dialog"
      aria-label={title}
      style={{ ...position, position: inModal ? "absolute" : "fixed" }}
    >
      {showHeader && (
        <header>
          <strong>{title}</strong>
          <IconButton
            type="button"
            aria-label={`关闭${title}`}
            onClick={() => {
              close();
              anchor.focus();
            }}
          >
            <X size={14} />
          </IconButton>
        </header>
      )}
      {children}
    </div>,
    container,
  );
}
