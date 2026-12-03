import { createContext, useContext, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "./controls";

const NavigationContext = createContext<{ openId: string; setOpenId: (id: string) => void } | null>(null);
/** Opening a task group collapses the previous one, including on route changes. */
export function NavigationGroups({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState("");
  const value = useMemo(() => ({ openId, setOpenId }), [openId]);
  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

/** Collapsible navigation, shared by the console and Showcase. */
export function NavigationGroup({
  label,
  icon,
  activeKey,
  children,
}: {
  label: string;
  icon?: ReactNode;
  activeKey: string;
  children: ReactNode;
}) {
  const id = useId();
  const context = useContext(NavigationContext);
  const [localOpen, setOpen] = useState(!!activeKey);
  const setOpenId = context?.setOpenId;
  const open = context ? context.openId === id : localOpen;
  useEffect(() => {
    if (activeKey) {
      if (setOpenId) setOpenId(id);
      else setOpen(true);
    }
  }, [activeKey, id, setOpenId]);
  return (
    <div className="navigation-group">
      <Button
        className="navigation-group-trigger"
        variant="ghost"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => context ? context.setOpenId(open ? "" : id) : setOpen(!open)}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown className="navigation-group-chevron" size={16} />
      </Button>
      <div id={id} className="navigation-group-items" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
