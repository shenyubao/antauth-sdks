import { useEffect, useState, type ReactNode } from "react";

export function BrandSurface({
  theme = "system",
  accent = "blue",
  className = "",
  lang,
  hostedBrandScope,
  children,
}: {
  theme?: "system" | "light" | "dark";
  accent?: "blue" | "violet" | "teal";
  className?: string;
  lang?: string;
  hostedBrandScope?: string;
  children: ReactNode;
}) {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    const observer = new MutationObserver(() =>
      setDark(document.documentElement.classList.contains("dark")),
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className={`ui-brand ${className}`}
      lang={lang}
      data-hosted-brand={hostedBrandScope}
      data-brand-theme={theme === "system" ? (dark ? "dark" : "light") : theme}
      data-brand-accent={accent}
    >
      {children}
    </div>
  );
}
