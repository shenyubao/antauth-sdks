import { useEffect, useId, useRef, useState } from "react";
import { ImageIcon, RotateCw, Upload, X } from "lucide-react";
import { Button, Input } from "./controls";
import "./resourceInputs.css";

/** Image presentation only. The business owner validates, uploads and saves it. */
export function ImageResource({
  label, src, accept = "image/png,image/jpeg,image/webp", hint, busy = false,
  disabled = false, onSelect, onRemove,
}: {
  label: string;
  src?: string;
  accept?: string;
  hint?: string;
  busy?: boolean;
  disabled?: boolean;
  onSelect?: (file: File) => void;
  onRemove?: () => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setFailed(false); setAttempt(0); }, [src]);
  return (
    <div className="ui-image-resource" role="group" aria-labelledby={id} aria-busy={busy}>
      <span id={id} className="ui-resource-label">{label}</span>
      <div className="ui-image-resource-content">
        <div className="ui-image-resource-thumbnail">
          {src && !failed ? (
            <a href={src} target="_blank" rel="noreferrer" aria-label={`查看${label}`}>
              <img key={`${src}:${attempt}`} src={src} alt="" referrerPolicy="no-referrer"
                onError={() => setFailed(true)} />
            </a>
          ) : <ImageIcon size={25} aria-hidden="true" />}
        </div>
        <div className="ui-image-resource-description">
          <span role={busy ? "status" : undefined}>{busy ? "正在上传…" : failed ? "图片加载失败" : src ? "已选择图片" : "尚未选择图片"}</span>
          <div className="ui-image-resource-actions">
            {onSelect && <>
              <Input ref={input} type="file" accept={accept} className="ui-resource-file"
                aria-label={`选择${label}`} tabIndex={-1} disabled={disabled || busy} onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) onSelect(file);
                }} />
              <Button type="button" density="compact" disabled={disabled || busy} onClick={() => input.current?.click()}>
                <Upload size={14} aria-hidden="true" />{src ? "替换图片" : "上传图片"}
              </Button>
            </>}
            {failed && <Button type="button" density="compact" variant="text" disabled={busy}
              onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>
              <RotateCw size={14} aria-hidden="true" />重试加载
            </Button>}
            {src && onRemove && <Button type="button" density="compact" variant="text"
              disabled={disabled || busy} aria-label={`移除${label}`} onClick={onRemove}>
              <X size={14} aria-hidden="true" />移除
            </Button>}
          </div>
        </div>
      </div>
      {hint && <small className="ui-resource-hint">{hint}</small>}
    </div>
  );
}
