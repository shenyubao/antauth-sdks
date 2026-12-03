import { createContext, useContext, type ReactNode } from "react";
import { ErrorBox, Field, Select } from "./ui";
import { hostedMessages } from "./hosted-messages";

export const hostedLocales = [
  { value: "zh-CN", label: "简体中文" },
  { value: "zh-TW", label: "繁體中文" },
  { value: "en", label: "English" },
  { value: "ja", label: "日本語" },
] as const;

export type HostedLocale = (typeof hostedLocales)[number]["value"];
export type Localize = (message: string, values?: Record<string, string | number>) => string;
const LocaleContext = createContext<HostedLocale>("zh-CN");

export function isHostedLocale(value: string | null | undefined): value is HostedLocale {
  return hostedLocales.some((locale) => locale.value === value);
}

export function resolveHostedLocale(setting: string | undefined, languages: readonly string[]) {
  if (isHostedLocale(setting)) return setting;
  if (setting === "system") {
    for (const language of languages) {
      if (/^zh(?:-|$)/i.test(language))
        return /-(hant|tw|hk|mo)(-|$)/i.test(language) ? "zh-TW" : "zh-CN";
      if (/^en(?:-|$)/i.test(language)) return "en";
      if (/^ja(?:-|$)/i.test(language)) return "ja";
    }
  }
  return "zh-CN";
}

export function hostedText(locale: HostedLocale): Localize {
  return (message, values) => {
    const index = locale === "zh-TW" ? 0 : locale === "en" ? 1 : 2;
    const translated = locale === "zh-CN" ? message : hostedMessages[message]?.[index] ?? message;
    return values ? translated.replace(/\{([a-zA-Z]+)\}/g, (key, name: string) => String(values[name] ?? key)) : translated;
  };
}

export function HostedLocaleProvider({ locale, children }: { locale: HostedLocale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useHostedLocale() {
  return useContext(LocaleContext);
}

export function useHostedText() {
  return hostedText(useHostedLocale());
}

export function HostedError({ error }: { error?: string | Error | null }) {
  const t = useHostedText();
  return <ErrorBox error={error instanceof Error ? t(error.message) : error ? t(error) : error} />;
}

export function localizedPasswordRequirement(message: string, t: Localize) {
  const minimum = message.match(/^至少 (\d+) 位$/);
  return minimum ? t("至少 {count} 位", { count: minimum[1] }) : t(message);
}

export function HostedLanguageSelect({ locale, change }: { locale: HostedLocale; change: (value: HostedLocale) => void }) {
  return (
    <Select aria-label={hostedText(locale)("登录语言")} value={locale} onChange={(event) => {
      if (isHostedLocale(event.target.value)) change(event.target.value);
    }}>
      <HostedLanguageOptions />
    </Select>
  );
}

export function HostedLanguageOptions() {
  return hostedLocales.map(({ value, label }) => <option key={value} value={value} lang={value}>{label}</option>);
}

export function PreviewLanguageField({ value, change, compact = false }: { value: string; change: (value: string) => void; compact?: boolean }) {
  return (
    <Field label="预览语言">
      <Select density={compact ? "compact" : undefined} value={value} onChange={(event) => change(event.target.value)}>
        <option value="configured">按品牌配置</option>
        <HostedLanguageOptions />
      </Select>
    </Field>
  );
}
