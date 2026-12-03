import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Monitor, Smartphone, Expand } from "lucide-react";
import { Button, IconButton } from "./controls";
import { Modal } from "./overlays";
import "./previewWorkbench.css";

/** Uses a real viewport so responsive styles match the published page. */
export function PreviewWorkbench({
  title,
  children,
  fillHeight = false,
  toolbar,
}: {
  title: string;
  children: ReactNode;
  /** Fill an explicitly bounded parent; the canvas scrolls without shrinking the page to its height. */
  fillHeight?: boolean;
  toolbar?: ReactNode;
}) {
  const [device, setDevice] = useState("desktop");
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => {
      if (media.matches) setDevice("mobile");
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const renderControls = (labeled: boolean) => {
    const DeviceButton = labeled ? Button : IconButton;
    return (
      <>
        <DeviceButton
          type="button"
          density="compact"
          aria-label="桌面预览"
          title="桌面预览"
          aria-pressed={device === "desktop"}
          onClick={() => setDevice("desktop")}
        >
          <Monitor size={16} />
          {labeled && "桌面预览"}
        </DeviceButton>
        <DeviceButton
          type="button"
          density="compact"
          aria-label="手机预览"
          title="手机预览"
          aria-pressed={device === "mobile"}
          onClick={() => setDevice("mobile")}
        >
          <Smartphone size={16} />
          {labeled && "手机预览"}
        </DeviceButton>
      </>
    );
  };
  return (
    <section
      className={`ui-preview-workbench${fillHeight ? " ui-preview-workbench-fill" : ""}`}
      aria-label={title}
    >
      <div className="ui-preview-toolbar" role="group" aria-label="预览设备">
        {renderControls(false)}
        {toolbar}
        <IconButton
          type="button"
          density="compact"
          aria-label="放大预览"
          title="放大预览"
          onClick={() => setExpanded(true)}
        >
          <Expand size={16} />
        </IconButton>
      </div>
      {!expanded && (
        <PreviewViewport title={title} device={device} fillHeight={fillHeight}>
          {children}
        </PreviewViewport>
      )}
      {expanded && (
        <Modal
          title="放大登录预览"
          wide
          fillHeight
          close={() => setExpanded(false)}
        >
          <div className="dialog-body ui-preview-expanded">
            <div className="ui-preview-toolbar">{renderControls(true)}</div>
            <PreviewViewport
              title={title}
              device={device}
              fillHeight
              fitPage
              onEscape={() => setExpanded(false)}
            >
              {children}
            </PreviewViewport>
          </div>
        </Modal>
      )}
    </section>
  );
}

function PreviewViewport({
  title,
  device,
  children,
  onEscape,
  fillHeight = false,
  fitPage = false,
}: {
  title: string;
  device: string;
  children: ReactNode;
  onEscape?: () => void;
  fillHeight?: boolean;
  fitPage?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const viewportWidth = device === "mobile" ? 375 : 1024;
  const viewportHeight = 720;
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((old) =>
        old.width === width && old.height === height ? old : { width, height },
      );
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const fullBleedDesktop =
    device === "desktop" && fillHeight && !fitPage && size.width >= viewportWidth;
  const renderedWidth = fullBleedDesktop ? size.width : viewportWidth;
  const renderedHeight = fullBleedDesktop
    ? Math.max(viewportHeight, size.height)
    : viewportHeight;
  const scale = fullBleedDesktop
    ? 1
    : Math.min(
        1,
        Math.max(0.1, size.width / (viewportWidth + 24)),
        fitPage
          ? Math.max(
              0.05,
              (size.height - (device === "mobile" ? 16 : 0)) / viewportHeight,
            )
          : 1,
      );
  function ready() {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    doc.head
      .querySelectorAll("[data-preview-style]")
      .forEach((node) => node.remove());
    document
      .querySelectorAll('link[rel="stylesheet"], style')
      .forEach((node) => {
        const copy = node.cloneNode(true) as HTMLElement;
        copy.setAttribute("data-preview-style", "");
        if (copy instanceof HTMLLinkElement)
          copy.href = (node as HTMLLinkElement).href;
        doc.head.appendChild(copy);
      });
    setMount(doc.body);
  }
  return (
    <div
      ref={host}
      className={`ui-preview-canvas${fillHeight ? " ui-preview-canvas-fill" : ""}${fullBleedDesktop ? " ui-preview-canvas-bleed" : ""}`}
      data-device={device}
      onKeyDown={(event) => {
        if (event.key === "Escape" && onEscape) {
          event.preventDefault();
          event.stopPropagation();
          onEscape();
        }
      }}
    >
      <div
        className="ui-preview-fit"
        style={{
          width: renderedWidth * scale,
          height: renderedHeight * scale,
        }}
      >
        <iframe
          ref={frame}
          title={title}
          onLoad={ready}
          srcDoc={
            '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="form-action \'none\'"><title>登录预览</title></head><body></body></html>'
          }
          style={{
            width: renderedWidth,
            height: renderedHeight,
            transform: `scale(${scale})`,
          }}
        />
      </div>
      {mount && createPortal(children, mount)}
    </div>
  );
}
