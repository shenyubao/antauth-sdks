import { Input, Select, Field } from "./ui";
import type { components } from "./api.generated";
export type UserField = components["schemas"]["UserFieldView"];
export type FieldPage = components["schemas"]["UserFieldPage"];
export type Profile = components["schemas"]["UserDirectoryProfile"];
export type Scalar = string | number | boolean | null;
export const typeNames: Record<UserField["data_type"], string> = {
  string: "字符串",
  number: "数字",
  boolean: "布尔值",
  enum: "枚举",
  date: "日期",
  datetime: "日期时间",
};
export function fieldLabel(field: {
  label: string;
  labels?: Record<string, string>;
}, language?: string) {
  const locale = (
    language || document.documentElement.lang ||
    navigator.language ||
    "zh-CN"
  ).toLowerCase();
  const key = locale.startsWith("zh")
    ? locale.includes("tw") || locale.includes("hk") || locale.includes("hant")
      ? "zh-TW"
      : "zh-CN"
    : locale.startsWith("ja")
      ? "ja"
      : locale.startsWith("en")
        ? "en"
        : "";
  return field.labels?.[key] || field.label;
}
export function fieldText(
  value: unknown,
  kind: UserField["data_type"],
): string {
  if (value === null || value === undefined) return "";
  if (kind === "datetime") {
    const date = new Date(String(value));
    if (!Number.isNaN(date.getTime())) {
      date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
      return date.toISOString().slice(0, 23);
    }
  }
  return String(value);
}
export function fieldValue(
  value: string,
  kind: UserField["data_type"],
): Scalar {
  if (value === "") return null;
  if (kind === "number") {
    const result = Number(value);
    if (!Number.isFinite(result)) throw new Error("请输入有效数字");
    return result;
  }
  if (kind === "boolean") {
    if (!["true", "false"].includes(value))
      throw new Error("布尔值需要选择是或否");
    return value === "true";
  }
  if (kind === "datetime") {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new Error("请输入有效时间");
    return date.toISOString();
  }
  return value;
}
export function FieldValueInput({
  field,
  value,
  onChange,
  disabled,
  label,
  showKey = true,
}: {
  field: Pick<
    UserField,
    | "key"
    | "label"
    | "data_type"
    | "rules"
    | "required"
    | "description"
    | "sensitive"
  > & { labels?: Record<string, string> };
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
  showKey?: boolean;
}) {
  const type = field.data_type;
  return (
    <Field
      label={label || fieldLabel(field)}
      required={field.required}
      hint={[
        showKey ? field.key : "",
        field.description,
        field.sensitive ? "仅所有者和管理员可读取" : "",
      ]
        .filter(Boolean)
        .join(" · ")}
    >
      {type === "enum" || type === "boolean" ? (
        <Select
          value={value}
          disabled={disabled}
          required={field.required}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">未设置</option>
          {(type === "boolean"
            ? ["true", "false"]
            : field.rules.options || []
          ).map((option) => (
            <option key={option} value={option}>
              {type === "boolean" ? (option === "true" ? "是" : "否") : option}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          type={
            type === "number"
              ? "number"
              : type === "date"
                ? "date"
                : type === "datetime"
                  ? "datetime-local"
                  : "text"
          }
          step={
            type === "number"
              ? "any"
              : type === "datetime"
                ? "0.001"
                : undefined
          }
          min={
            type === "number" ? (field.rules.minimum ?? undefined) : undefined
          }
          max={
            type === "number" ? (field.rules.maximum ?? undefined) : undefined
          }
          minLength={type === "string" ? field.rules.min_length : undefined}
          maxLength={type === "string" ? field.rules.max_length : undefined}
          required={field.required}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}
