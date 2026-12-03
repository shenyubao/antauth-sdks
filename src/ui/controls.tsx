import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Eye, EyeOff, Loader2, Search } from "lucide-react";

export type Density = "compact" | "default" | "large";
const classes = (...values: (string | false | undefined)[]) =>
  [
    ...new Set(values.filter(Boolean).join(" ").split(/\s+/).filter(Boolean)),
  ].join(" ");
const densityClass = (density?: Density) =>
  density && density !== "default" ? `ui-density-${density}` : undefined;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "text" | "ghost" | "danger";
  density?: Density;
  loading?: boolean;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant, density, loading, className = "", children, disabled, ...props },
    ref,
  ) {
    // Existing button classes remain supported without changing their DOM or
    // native submit behavior. New code should specify type explicitly in forms.
    const existing = /(?:^|\s)(?:button|icon-button|text-button)(?:\s|$)/.test(
      className,
    );
    const appearance =
      variant === "text"
        ? "text-button"
        : variant === "ghost"
          ? "button ui-button-ghost"
          : variant
            ? `button ${variant}`
            : existing
              ? ""
              : "button secondary";
    return (
      <button
        {...props}
        ref={ref}
        data-ui="button"
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        className={classes(appearance, densityClass(density), className)}
      >
        {loading && <Loader2 size={14} className="spin" aria-hidden="true" />}
        {children}
      </button>
    );
  },
);
export const IconButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function IconButton({ className, ...props }, ref) {
    return (
      <Button
        {...props}
        ref={ref}
        className={classes("icon-button", className)}
      />
    );
  },
);
export const TextButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function TextButton({ className, ...props }, ref) {
    return (
      <Button
        {...props}
        ref={ref}
        className={classes("text-button", className)}
      />
    );
  },
);

/** Structural hit areas for navigation, cards, menus, trees and canvas handles.
 * Their layout belongs to the module; ordinary form actions use Button. */
export const Action = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function Action(props, ref) {
  return <button {...props} ref={ref} data-ui="action" />;
});

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  density?: Density;
  invalid?: boolean;
  surface?: "default" | "filled";
  leading?: ReactNode;
  trailing?: ReactNode;
  passwordToggle?: { showLabel: string; hideLabel: string };
};
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    density,
    invalid,
    surface = "default",
    leading,
    trailing,
    passwordToggle,
    className,
    type,
    ...props
  },
  ref,
) {
  const [revealed, setRevealed] = useState(false);
  const canTogglePassword = type === "password" && !!passwordToggle;
  const resolvedType = canTogglePassword && revealed ? "text" : type;
  const decorated = !!(leading || trailing || canTogglePassword);
  const filled = surface === "filled" ? "ui-input-filled" : undefined;
  if (!decorated) {
    return (
      <input
        {...props}
        ref={ref}
        type={resolvedType}
        data-ui="input"
        aria-invalid={invalid || props["aria-invalid"]}
        className={classes("ui-input", densityClass(density), filled, className)}
      />
    );
  }
  return (
    <span
      className={classes(
        "ui-input-box",
        densityClass(density),
        filled,
        invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true"
          ? "ui-input-box-invalid"
          : undefined,
        props.disabled && "ui-input-box-disabled",
        className,
      )}
    >
      {leading && (
        <span className="ui-input-leading" aria-hidden="true">
          {leading}
        </span>
      )}
      <input
        {...props}
        ref={ref}
        type={resolvedType}
        data-ui="input"
        aria-invalid={invalid || props["aria-invalid"]}
        className="ui-input"
      />
      {canTogglePassword && (
        <button
          type="button"
          className="ui-input-toggle"
          aria-label={
            revealed ? passwordToggle.hideLabel : passwordToggle.showLabel
          }
          aria-pressed={revealed}
          disabled={props.disabled}
          onClick={(event) => {
            event.preventDefault();
            setRevealed((old) => !old);
          }}
        >
          {revealed ? (
            <EyeOff size={15} aria-hidden="true" />
          ) : (
            <Eye size={15} aria-hidden="true" />
          )}
        </button>
      )}
      {trailing && <span className="ui-input-trailing">{trailing}</span>}
    </span>
  );
});
export const NumberInput = forwardRef<
  HTMLInputElement,
  Omit<InputProps, "type">
>(function NumberInput(props, ref) {
  return <Input {...props} ref={ref} type="number" />;
});
export const DateInput = forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  function DateInput(props, ref) {
    return <Input {...props} ref={ref} type="date" />;
  },
);
export const Checkbox = forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  function Checkbox(props, ref) {
    return <Input {...props} ref={ref} type="checkbox" />;
  },
);
export const Radio = forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  function Radio(props, ref) {
    return <Input {...props} ref={ref} type="radio" />;
  },
);
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & {
    density?: Density;
    invalid?: boolean;
  }
>(function Select({ density, invalid, className, ...props }, ref) {
  return (
    <select
      {...props}
      ref={ref}
      data-ui="select"
      aria-invalid={invalid || props["aria-invalid"]}
      className={classes("ui-select", densityClass(density), className)}
    />
  );
});
export const TextArea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
>(function TextArea({ invalid, className, ...props }, ref) {
  return (
    <textarea
      {...props}
      ref={ref}
      data-ui="textarea"
      aria-invalid={invalid || props["aria-invalid"]}
      className={classes("ui-textarea", className)}
    />
  );
});

export const SearchInput = forwardRef<
  HTMLInputElement,
  InputProps & {
    containerClassName?: string;
    shortcut?: string;
    trailing?: ReactNode;
  }
>(function SearchInput(
  { containerClassName, shortcut, trailing, density, ...props },
  ref,
) {
  return (
    <div
      className={classes(
        "ui-search",
        densityClass(density),
        containerClassName,
      )}
    >
      <Search size={15} aria-hidden="true" />
      <Input {...props} ref={ref} type={props.type || "search"} />
      {trailing || (shortcut && <kbd aria-hidden="true">{shortcut}</kbd>)}
    </div>
  );
});

type FieldProps = LabelHTMLAttributes<HTMLLabelElement> & {
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  layout?: "stacked";
};
export function Field({
  label,
  required,
  hint,
  error,
  children,
  className,
  layout,
  ...props
}: FieldProps) {
  const id = useId();
  const child = isValidElement<{
    required?: boolean;
    "aria-invalid"?: boolean | "true" | "false";
    "aria-describedby"?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
  }>(children)
    ? children
    : null;
  const describedBy =
    [
      child?.props["aria-describedby"],
      hint ? `${id}-hint` : "",
      error ? `${id}-error` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  const control =
    child && (label != null || required || hint || error)
      ? cloneElement(child, {
          required: child.props.required ?? required,
          "aria-invalid": error ? true : child.props["aria-invalid"],
          "aria-describedby": describedBy,
          "aria-labelledby":
            child.props["aria-labelledby"] ||
            (label != null && !child.props["aria-label"]
              ? `${id}-label`
              : undefined),
        })
      : children;
  const choice = child?.type === Checkbox || child?.type === Radio;
  return (
    <label
      {...props}
      className={classes(
        "field",
        layout === "stacked" && "ui-field-stacked",
        choice && "ui-field-choice",
        error && "ui-field-invalid",
        className,
      )}
    >
      {label != null && (
        <span>
          <span id={`${id}-label`}>{label}</span>
          {required && (
            <span className="required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      )}
      {control}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
      {error && (
        <small id={`${id}-error`} className="ui-field-error">
          {error}
        </small>
      )}
    </label>
  );
}
