import { useId, useRef } from "react";
import { Radio } from "./controls";

export type SegmentedOption = {
  value: string;
  label: string;
  disabled?: boolean;
};
export function SegmentedControl({
  options,
  value,
  onChange,
  disabled = false,
  label,
  sizing = "equal",
  accent = "surface",
}: {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label: string;
  sizing?: "equal" | "content";
  accent?: "surface" | "primary";
}) {
  const name = useId();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const enabled = options.filter((option) => !option.disabled);
  const focusValue = enabled.some((option) => option.value === value)
    ? value
    : enabled[0]?.value;
  return (
    <div
      className={`ui-segmented${sizing === "content" ? " ui-segmented-content" : ""}${accent === "primary" ? " ui-segmented-primary" : ""}`}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
    >
      {options.map((option, index) => (
        <label
          key={option.value}
          className="ui-segmented-option"
          data-checked={option.value === value}
          data-disabled={disabled || option.disabled || undefined}
        >
          <Radio
            ref={(element) => {
              inputs.current[index] = element;
            }}
            name={name}
            value={option.value}
            checked={option.value === value}
            disabled={disabled || option.disabled}
            tabIndex={option.value === focusValue ? 0 : -1}
            onChange={() => onChange(option.value)}
            onKeyDown={(event) => {
              if (
                ![
                  "ArrowLeft",
                  "ArrowRight",
                  "ArrowUp",
                  "ArrowDown",
                  "Home",
                  "End",
                ].includes(event.key)
              )
                return;
              event.preventDefault();
              const position = enabled.findIndex(
                (item) => item.value === option.value,
              );
              const next =
                event.key === "Home"
                  ? enabled[0]
                  : event.key === "End"
                    ? enabled.at(-1)
                    : enabled[
                        (position +
                          (["ArrowLeft", "ArrowUp"].includes(event.key)
                            ? -1
                            : 1) +
                          enabled.length) %
                          enabled.length
                      ];
              if (next) {
                onChange(next.value);
                inputs.current[
                  options.findIndex((item) => item.value === next.value)
                ]?.focus();
              }
            }}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
