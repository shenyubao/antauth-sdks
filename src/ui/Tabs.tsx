import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "./controls";
export type TabOption = { value: string; label: string; disabled?: boolean };

/** Manual activation keeps async panels and unsaved drafts in place while focus moves. */
export function Tabs({
  options,
  value,
  onChange,
  label,
  disabled = false,
  appearance = "pills",
  children,
}: {
  options: TabOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
  appearance?: "pills" | "underline";
  children: ReactNode;
}) {
  const id = useId(),
    buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const [focused, setFocused] = useState(value);
  useEffect(() => setFocused(value), [value]);
  const enabled = options.filter((o) => !o.disabled),
    focusValue = enabled.some((o) => o.value === focused)
      ? focused
      : enabled[0]?.value;
  const tabId = (key: string) => id + "-tab-" + encodeURIComponent(key),
    panelId = id + "-panel";
  return (
    <>
      <div
        className={`tabs${appearance === "underline" ? " ui-tabs-underline" : ""}`}
        role="tablist"
        aria-label={label}
      >
        {options.map((option) => (
          <Button
            key={option.value}
            ref={(element) => {
              buttons.current[option.value] = element;
            }}
            id={tabId(option.value)}
            type="button"
            role="tab"
            aria-selected={value === option.value}
            aria-controls={panelId}
            tabIndex={!disabled && focusValue === option.value ? 0 : -1}
            density="compact"
            variant={
              appearance === "underline"
                ? "ghost"
                : value === option.value
                  ? "primary"
                  : "ghost"
            }
            disabled={disabled || option.disabled}
            onFocus={() => setFocused(option.value)}
            onClick={() => {
              setFocused(option.value);
              onChange(option.value);
            }}
            onKeyDown={(event) => {
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const index = enabled.findIndex((o) => o.value === option.value);
              const next =
                event.key === "Home"
                  ? enabled[0]
                  : event.key === "End"
                    ? enabled.at(-1)
                    : enabled[
                        (index +
                          (event.key === "ArrowLeft" ? -1 : 1) +
                          enabled.length) %
                          enabled.length
                      ];
              if (next) {
                setFocused(next.value);
                buttons.current[next.value]?.focus();
              }
            }}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(value)}
        tabIndex={0}
      >
        {children}
      </div>
    </>
  );
}
