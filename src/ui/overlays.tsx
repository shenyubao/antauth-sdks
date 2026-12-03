import * as Dialog from "@radix-ui/react-dialog";
import { X, Loader2, Inbox } from "lucide-react";
import { useId, useRef, type ReactNode, type ComponentProps } from "react";
import { BrandSurface } from "./BrandSurface";
import { IconButton } from "./controls";

type PortalBrandProps = Pick<
  ComponentProps<typeof BrandSurface>,
  "theme" | "accent"
>;
function PortalBrand({
  brand,
  children,
}: {
  brand?: PortalBrandProps;
  children: ReactNode;
}) {
  return brand ? (
    <BrandSurface {...brand}>{children}</BrandSurface>
  ) : (
    <>{children}</>
  );
}

export function Modal({
  title,
  children,
  close,
  wide = false,
  fullscreen = false,
  description,
  busy = false,
  actions,
  size = "default",
  fillHeight = false,
  label,
  brand,
  returnFocusTo,
}: {
  returnFocusTo?: () => HTMLElement | null;
  brand?: PortalBrandProps;
  title: ReactNode;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  fullscreen?: boolean;
  description?: string;
  busy?: boolean;
  actions?: ReactNode;
  size?: "default" | "wide" | "workspace";
  fillHeight?: boolean;
  label?: string;
}) {
  const descriptionId = useId();
  const returnFocus = useRef(document.activeElement as HTMLElement | null);
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Portal>
        <PortalBrand brand={brand}>
          <Dialog.Overlay className="dialog-overlay" />
          <Dialog.Content
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              const explicit = returnFocusTo?.();
              const target = explicit?.isConnected
                ? explicit
                : returnFocus.current;
              if (target?.isConnected) target.focus();
            }}
            className={`dialog-content ${wide || size === "wide" ? "wide" : ""} ${size === "workspace" ? "workspace" : ""} ${fillHeight ? "fill-height" : ""} ${fullscreen ? "fullscreen" : ""}`}
            {...(label ? { "aria-labelledby": undefined } : {})}
            aria-label={label}
            aria-describedby={description ? descriptionId : undefined}
          >
            <header className="dialog-header">
              <Dialog.Title
                title={typeof title === "string" ? title : undefined}
              >
                {title}
              </Dialog.Title>
              <div className="dialog-header-actions">
                {actions}
                <Dialog.Close asChild>
                  <IconButton type="button" disabled={busy} aria-label="关闭">
                    <X size={18} />
                  </IconButton>
                </Dialog.Close>
              </div>
            </header>
            {description && (
              <Dialog.Description
                id={descriptionId}
                className="dialog-description"
              >
                {description}
              </Dialog.Description>
            )}
            {children}
          </Dialog.Content>
        </PortalBrand>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Drawer({
  title,
  children,
  close,
  busy = false,
  actions,
  label,
}: {
  title: ReactNode;
  children: ReactNode;
  close: () => void;
  busy?: boolean;
  actions?: ReactNode;
  label?: string;
}) {
  const returnFocus = useRef(document.activeElement as HTMLElement | null);
  const closeButton = (
    <Dialog.Close asChild>
      <IconButton type="button" disabled={busy} aria-label="关闭">
        <X size={18} />
      </IconButton>
    </Dialog.Close>
  );
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay drawer-overlay" />
        <Dialog.Content
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const target = returnFocus.current;
            if (target?.isConnected) target.focus();
          }}
          className="drawer-content"
          {...(label ? { "aria-labelledby": undefined } : {})}
          aria-label={label}
          aria-describedby={undefined}
        >
          <header className="dialog-header drawer-header">
            <Dialog.Title
              aria-label={label}
              title={typeof title === "string" ? title : undefined}
            >
              {title}
            </Dialog.Title>
            {actions ? (
              <div className="drawer-header-actions">
                {actions}
                {closeButton}
              </div>
            ) : (
              closeButton
            )}
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Busy({ label = "正在加载…" }: { label?: string }) {
  return (
    <div className="loading" role="status">
      <Loader2 className="spin" size={20} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
export function ErrorBox({ error }: { error: unknown }) {
  return (
    <p role="alert" className="error-box">
      {error instanceof Error ? error.message : String(error)}
    </p>
  );
}
export function EmptyState({
  title,
  description,
  density = "default",
  icon = <Inbox size={30} />,
  children,
}: {
  title?: string;
  description?: string;
  density?: "default" | "compact";
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      className={`empty-state${density === "compact" ? " empty-state-compact" : ""}`}
    >
      <div className="empty-icon" aria-hidden="true">
        {icon}
      </div>
      {title && <h3>{title}</h3>}
      {description && <p>{description}</p>}
      {children}
    </div>
  );
}
