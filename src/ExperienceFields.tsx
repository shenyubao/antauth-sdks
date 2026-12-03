import { useRef, useState } from "react";
import { Button, Checkbox, Modal } from "./ui";
import { FieldValueInput, fieldLabel, fieldText } from "./directory-data";
import type { components } from "./api.generated";
import { AgreementText, agreementText } from "./AgreementText";
import { useHostedLocale, useHostedText } from "./HostedLocale";
type PublicField = components["schemas"]["ExperiencePublicField"];
type Agreement = components["schemas"]["Agreement"];

export function ExperienceFields({
  fields,
  values,
  setValue,
  disabled = false,
  registration = false,
}: {
  fields: PublicField[];
  values: Record<string, string>;
  setValue: (key: string, value: string) => void;
  disabled?: boolean;
  registration?: boolean;
}) {
  const locale = useHostedLocale();
  return (
    <>
      {fields.map((field) => (
        <FieldValueInput
          key={field.key}
          field={{
            ...field,
            required: !!(registration
              ? field.registration_required
              : field.login_required),
            sensitive: false,
            description: "",
          }}
          value={
            values[field.key] ?? fieldText(field.default_value, field.data_type)
          }
          disabled={disabled}
          label={fieldLabel(field, locale)}
          showKey={false}
          onChange={(value) => setValue(field.key, value)}
        />
      ))}
    </>
  );
}

export function AgreementChoices({
  terms,
  accepted,
  setAccepted,
  disabled = false,
}: {
  terms: Agreement[];
  accepted: string[];
  setAccepted: (value: string[]) => void;
  disabled?: boolean;
}) {
  const locale = useHostedLocale();
  const t = useHostedText();
  const [reading, setReading] = useState<Agreement | null>(null);
  const readerButton = useRef<HTMLElement | null>(null);
  const openText = reading && agreementText(reading, locale);
  const inPreview = readerButton.current?.ownerDocument !== document;
  return (
    <div className="hosted-agreements">
      {terms.map((term) => {
        const value = agreementText(term, locale);
        return (
          <div className="hosted-agreement-row" key={term.id}>
            <label>
              <Checkbox
                checked={accepted.includes(term.id)}
                required={term.required}
                disabled={disabled}
                onChange={(event) => setAccepted(event.target.checked
                  ? [...accepted, term.id] : accepted.filter((id) => id !== term.id))}
              />
              <span>{t("我已阅读并同意《{title}》", { title: value.title })}{term.required ? t("（必选）") : t("（可选）")}</span>
            </label>
            {value.content ? (
              <Button type="button" density="compact" variant="text"
                aria-label={t("查看协议 {title}", { title: value.title })} onClick={(event) => {
                  readerButton.current = event.currentTarget;
                  setReading(term);
                }}>{t("查看正文")}</Button>
            ) : (
              <a href={value.url} target="_blank" rel="noreferrer">{value.title}</a>
            )}
          </div>
        );
      })}
      {openText && (inPreview ? (
        <section lang={locale} aria-label={openText.title}>
          <h3>{openText.title}</h3>
          <AgreementText value={openText} linkLabel={t("打开协议原文")} />
          <Button type="button" onClick={() => { setReading(null); readerButton.current?.focus(); }}>{t("关闭")}</Button>
        </section>
      ) : (
        <Modal title={openText.title} close={() => setReading(null)} returnFocusTo={() => readerButton.current}>
          <div className="dialog-body" lang={locale}>
            <AgreementText value={openText} linkLabel={t("打开协议原文")} />
          </div>
          <div className="dialog-actions">
            <Button type="button" onClick={() => setReading(null)}>{t("关闭")}</Button>
          </div>
        </Modal>
      ))}
    </div>
  );
}
