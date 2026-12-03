import { useState } from "react";
import { KeyRound } from "lucide-react";

function publicImage(value: string) {
  try {
    if (value.length > 2048 || /[\x00-\x20\x7f\\]/.test(value)) return "";
    const parsed = new URL(value);
    return parsed.protocol === "https:" &&
      !parsed.username &&
      !parsed.password &&
      !parsed.hash
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

function SourceMark({ source }: { source: string }) {
  const [failed, setFailed] = useState(false);
  return source && !failed ? (
    <img
      className="ui-identity-source__mark"
      src={source}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      decoding="async"
      onError={() => setFailed(true)}
    />
  ) : (
    <KeyRound className="ui-identity-source__mark" aria-hidden="true" />
  );
}

/** Same 20px source mark on configuration, hosted login and account identities. */
export function IdentitySourceLabel({
  name,
  logoUrl = "",
}: {
  name: string;
  logoUrl?: string;
}) {
  const source = publicImage(logoUrl);
  return (
    <span className="ui-identity-source">
      <SourceMark key={source} source={source} />
      <span className="ui-identity-source__name">{name}</span>
    </span>
  );
}
