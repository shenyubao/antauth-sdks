import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Plus, ShieldCheck } from "lucide-react";
import { Action } from "./controls";
import { Popover } from "./Popover";
import "./contextSwitcher.css";

type ContextOption = { value: string; label: string; description?: string };

/** Branded context picker with a selected item and a separate create action. */
export function ContextSwitcher({
  label,
  options,
  value,
  onChange,
  onCreate,
  createLabel,
  disabled = false,
}: {
  label: string;
  options: ContextOption[];
  value: string;
  onChange: (value: string) => void;
  onCreate: () => void;
  createLabel: string;
  disabled?: boolean;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  useEffect(() => {
    if (open) {
      optionsRef.current
        ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
        ?.focus({ preventScroll: true });
    }
  }, [open]);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <>
      <Action
        ref={trigger}
        type="button"
        className="ui-context-switcher"
        aria-label={`当前${label}：${selected?.label || "未选择"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span className="ui-context-symbol" aria-hidden="true">
          <ShieldCheck size={21} />
        </span>
        <strong title={selected?.label}>
          {selected?.label || `选择${label}`}
        </strong>
        <ChevronDown size={15} aria-hidden="true" />
      </Action>
      {open && trigger.current && (
        <Popover
          anchor={trigger.current}
          title={`切换${label}`}
          width={280}
          close={() => setOpen(false)}
          showHeader={false}
        >
          <div
            ref={optionsRef}
            className="ui-context-picker"
            onKeyDown={(event) => {
              if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
                return;
              event.preventDefault();
              const actions = Array.from(
                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "button:not(:disabled)",
                ),
              );
              const current = actions.indexOf(
                document.activeElement as HTMLButtonElement,
              );
              const index =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? actions.length - 1
                    : (current + (event.key === "ArrowDown" ? 1 : -1) +
                        actions.length) % actions.length;
              actions[index]?.focus();
            }}
          >
            <div
              className="ui-context-options"
              role="group"
              aria-label={`${label}列表`}
            >
              {options.length ? (
                options.map((option) => (
                  <Action
                    type="button"
                    key={option.value}
                    className="ui-context-option"
                    aria-pressed={option.value === value}
                    onClick={() => {
                      close();
                      onChange(option.value);
                    }}
                  >
                    <span className="ui-context-symbol" aria-hidden="true">
                      <ShieldCheck size={21} />
                    </span>
                    <span className="ui-context-option-label">
                      <strong title={option.label}>{option.label}</strong>
                      {option.description && <small>{option.description}</small>}
                    </span>
                    {option.value === value && (
                      <Check size={16} aria-hidden="true" />
                    )}
                  </Action>
                ))
              ) : (
                <p className="ui-context-empty">暂无{label}</p>
              )}
            </div>
            <Action
              type="button"
              className="ui-context-create"
              onClick={() => {
                close();
                onCreate();
              }}
            >
              <Plus size={18} aria-hidden="true" />
              {createLabel}
            </Action>
          </div>
        </Popover>
      )}
    </>
  );
}
