import { forwardRef } from "react";
import { Checkbox, type InputProps } from "./controls";

/** A controlled or uncontrolled native checkbox with switch semantics. */
export const Switch = forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  function Switch({ className = "", ...props }, ref) {
    return (
      <Checkbox
        {...props}
        ref={ref}
        role="switch"
        className={`ui-switch ${className}`}
      />
    );
  },
);
