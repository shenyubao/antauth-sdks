import { useId } from "react";
import { Button, Input } from "./controls";
import "./resourceInputs.css";

export function ColorInput({ label, value, onChange, disabled = false, defaultColor = "#E7EDF8" }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  defaultColor?: string;
}) {
  const id = useId();
  const valid = !value || /^#[\da-f]{6}$/i.test(value);
  return (
    <div className="ui-color-field" role="group" aria-labelledby={id}>
      <span id={id} className="ui-resource-label">{label}</span>
      <div className="ui-color-input">
        <Input type="color" aria-label={`${label}选择器`} className="ui-color-swatch"
          value={value && valid ? value : defaultColor} disabled={disabled}
          onChange={(event) => onChange(event.target.value)} />
        <Input value={value} maxLength={7} pattern="#[0-9a-fA-F]{6}" placeholder={defaultColor}
          aria-label={label} aria-describedby={`${id}-hint`} invalid={!valid} disabled={disabled}
          onChange={(event) => onChange(event.target.value)} />
        <Button type="button" variant="text" density="compact" disabled={disabled || !value}
          aria-label={`恢复默认${label}`} onClick={() => onChange("")}>默认</Button>
      </div>
      <small id={`${id}-hint`} className={valid ? "ui-resource-hint" : "ui-resource-error"}>
        {valid ? "选择颜色或填写六位十六进制值；留空使用主题默认颜色。" : "请输入 # 加六位十六进制颜色，例如 #E7EDF8。"}
      </small>
    </div>
  );
}
