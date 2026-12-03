import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, Search } from "lucide-react";
import { Action, Input } from "./controls";

export type SearchSelectOption = {
  value: string;
  label: string;
  description?: string;
  title?: string;
  searchText?: string;
  disabled?: boolean;
  group?: { id: string; label: string };
};
type OptionNode = {
  kind: "option";
  key: string;
  option: SearchSelectOption;
  parent?: string;
};
type GroupNode = {
  kind: "group";
  key: string;
  label: string;
  children: OptionNode[];
};
const normalize = (text: string) => text.normalize("NFKC").toLocaleLowerCase();

/** Callers supply labels and optional groups; search and keyboard behavior live here. */
export function SearchSelect({
  options,
  value,
  onChange,
  label,
  searchLabel = `搜索${label}`,
  placeholder = "搜索名称",
  emptyText = "没有匹配的结果",
  disabled = false,
  loading = false,
  required = false,
}: {
  options: SearchSelectOption[];
  value?: string;
  onChange: (value: string) => void;
  label: string;
  searchLabel?: string;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    search = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState(""),
    [active, setActive] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const tree = options.some((option) => option.group);
  const popupRole = tree ? "tree" : "listbox";
  const visible = options.filter((option) =>
    terms.every((term) =>
      normalize(
        `${option.label} ${option.description || ""} ${option.searchText || ""} ${option.group?.label || ""}`,
      ).includes(term),
    ),
  );
  const nodes: (GroupNode | OptionNode)[] = [];
  const groups = new Map<string, GroupNode>();
  for (const option of visible) {
    const node: OptionNode = {
      kind: "option",
      key: `option-${option.value}`,
      option,
    };
    if (option.group) {
      let group = groups.get(option.group.id);
      if (!group) {
        group = {
          kind: "group",
          key: `group-${option.group.id}`,
          label: option.group.label,
          children: [],
        };
        groups.set(option.group.id, group);
        nodes.push(group);
      }
      node.parent = group.key;
      group.children.push(node);
    } else nodes.push(node);
  }
  const expanded = (key: string) => terms.length > 0 || !collapsed.has(key);
  const rows = nodes.flatMap((node) =>
    node.kind === "group" && expanded(node.key)
      ? [node, ...node.children]
      : [node],
  );
  const enabled = rows.filter(
    (node) => node.kind === "group" || !node.option.disabled,
  );
  const selected = options.find((option) => option.value === value);
  const focused =
    enabled.find((node) => node.key === active) ||
    enabled.find(
      (node) => node.kind === "option" && node.option.value === value,
    ) ||
    enabled.find((node) => node.kind === "option") ||
    enabled[0];
  const focusId = focused?.key;
  const nodeId = (key: string) => `${id}-${encodeURIComponent(key)}`;
  const display = selected?.label || (loading ? "正在加载…" : `请选择${label}`);
  const selectedMeta = selected?.group?.label || selected?.description;
  const optionTitle = (option: SearchSelectOption) =>
    option.title ||
    [option.label, option.group?.label, option.description]
      .filter(Boolean)
      .join(" · ");
  function openMenu() {
    setQuery("");
    setActive(value ? `option-${value}` : "");
    setCollapsed(new Set());
    setOpen(true);
  }
  function closeMenu() {
    setOpen(false);
    trigger.current?.focus();
  }
  function choose(option: SearchSelectOption) {
    if (!option.disabled) {
      closeMenu();
      onChange(option.value);
    }
  }
  function toggleGroup(node: GroupNode) {
    setActive(node.key);
    if (terms.length) return;
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(node.key)) next.delete(node.key);
      else next.add(node.key);
      return next;
    });
  }
  function renderOption(node: OptionNode) {
    const option = node.option;
    return (
      <div
        key={node.key}
        id={nodeId(node.key)}
        role={tree ? "treeitem" : "option"}
        aria-level={tree ? (node.parent ? 2 : 1) : undefined}
        data-option={option.value}
        aria-selected={option.value === value}
        aria-disabled={option.disabled || undefined}
        data-active={node.key === focusId}
        className={`ui-search-select-option ${node.parent ? "ui-search-select-child" : ""} ${option.value === value ? "selected" : ""}`}
        title={optionTitle(option)}
        onMouseDown={(event) => event.preventDefault()}
        onMouseEnter={() => {
          if (!option.disabled) setActive(node.key);
        }}
        onClick={() => choose(option)}
      >
        <span className="ui-search-select-option-label">{option.label}</span>
        {option.description && (
          <small className="ui-search-select-meta">{option.description}</small>
        )}
        <span className="ui-search-select-check">
          {option.value === value && <Check size={14} />}
        </span>
      </div>
    );
  }
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        !root.current?.contains(event.target as Node)
      )
        return;
      const dialogs = document.querySelectorAll(
        ".dialog-content, .drawer-content",
      );
      const topDialog = dialogs.item(dialogs.length - 1);
      if (topDialog && !topDialog.contains(root.current)) return;
      // Handle the picker before Radix's document capture listener closes its modal.
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape, true);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (open) search.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open)
      list.current
        ?.querySelector<HTMLElement>('[data-active="true"]')
        ?.scrollIntoView?.({ block: "nearest" });
  }, [open, focusId]);
  return (
    <div
      className="field ui-search-select"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setOpen(false);
      }}
    >
      <span id={`${id}-label`}>
        {label}
        {required && (
          <span className="required" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <Action
        ref={trigger}
        type="button"
        className="ui-search-select-trigger"
        aria-label={label}
        aria-haspopup={popupRole}
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        disabled={disabled || !options.length}
        title={selected ? optionTitle(selected) : display}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            openMenu();
          }
        }}
      >
        <span className={selected ? "" : "muted"}>{display}</span>
        {selectedMeta && (
          <small className="ui-search-select-meta">{selectedMeta}</small>
        )}
        <ChevronDown size={15} />
      </Action>
      {open && (
        <div className="ui-search-select-dropdown">
          <div className="ui-search-select-search">
            <Search size={15} />
            <Input
              ref={search}
              role="combobox"
              aria-label={searchLabel}
              aria-haspopup={popupRole}
              aria-expanded={open}
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
              aria-activedescendant={focusId ? nodeId(focusId) : undefined}
              placeholder={placeholder}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive("");
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const index = enabled.findIndex(
                    (node) => node.key === focusId,
                  );
                  const next = Math.max(
                    0,
                    Math.min(
                      index + (event.key === "ArrowDown" ? 1 : -1),
                      enabled.length - 1,
                    ),
                  );
                  setActive(enabled[next]?.key || "");
                }
                if (
                  tree &&
                  focused &&
                  (event.key === "ArrowRight" || event.key === "ArrowLeft")
                ) {
                  event.preventDefault();
                  if (focused.kind === "group") {
                    if (event.key === "ArrowRight") {
                      if (!expanded(focused.key)) toggleGroup(focused);
                      else
                        setActive(
                          focused.children.find((node) => !node.option.disabled)
                            ?.key || focused.key,
                        );
                    } else if (expanded(focused.key)) toggleGroup(focused);
                  } else if (event.key === "ArrowLeft" && focused.parent)
                    setActive(focused.parent);
                }
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (focused?.kind === "group") toggleGroup(focused);
                  else if (focused) choose(focused.option);
                }
              }}
            />
          </div>
          <div
            className="ui-search-select-list"
            id={`${id}-list`}
            role={popupRole}
            aria-labelledby={`${id}-label`}
            ref={list}
          >
            {nodes.map((node) =>
              node.kind === "option" ? (
                renderOption(node)
              ) : (
                <div
                  key={node.key}
                  id={nodeId(node.key)}
                  role="treeitem"
                  aria-level={1}
                  aria-expanded={expanded(node.key)}
                  aria-labelledby={`${nodeId(node.key)}-label`}
                >
                  <div
                    data-group={node.key.slice(6)}
                    data-active={node.key === focusId}
                    className="ui-search-select-option ui-search-select-group"
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActive(node.key)}
                    onClick={() => toggleGroup(node)}
                  >
                    {expanded(node.key) ? (
                      <ChevronDown size={14} />
                    ) : (
                      <ChevronRight size={14} />
                    )}
                    <span
                      className="ui-search-select-option-label"
                      id={`${nodeId(node.key)}-label`}
                      title={node.label}
                    >
                      {node.label}
                    </span>
                  </div>
                  {expanded(node.key) && (
                    <div role="group">{node.children.map(renderOption)}</div>
                  )}
                </div>
              ),
            )}
          </div>
          {!visible.length && (
            <p className="ui-search-select-empty" role="status">
              {emptyText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
