import type { AnchorHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router";

type Props = (LinkProps & { href?: never }) | (AnchorHTMLAttributes<HTMLAnchorElement> & { to?: never });

/** A text link stays in the sentence; standalone navigation may use an action layout. */
export function InlineLink(props: Props) {
  const className = `ui-inline-link${props.className ? ` ${props.className}` : ""}`;
  if ("to" in props && props.to !== undefined) return <Link {...props as LinkProps} className={className} />;
  return <a {...props as AnchorHTMLAttributes<HTMLAnchorElement>} className={className} />;
}
