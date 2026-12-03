// src/index.tsx
import { useEffect as useEffect19, useRef as useRef22, useState as useState24 } from "react";

// ../../src/ui/controls.tsx
import {
  cloneElement,
  forwardRef as forwardRef3,
  isValidElement,
  useId,
  useState
} from "react";

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.js
import { forwardRef as forwardRef2, createElement as createElement2 } from "react";

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils.js
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var mergeClasses = (...classes2) => classes2.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/Icon.js
import { forwardRef, createElement } from "react";

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/defaultAttributes.js
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/Icon.js
var Icon = forwardRef(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.js
var createLucideIcon = (iconName, iconNode) => {
  const Component = forwardRef2(
    ({ className, ...props }, ref) => createElement2(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.js
var EyeOff = createLucideIcon("EyeOff", [
  [
    "path",
    {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      key: "ct8e1f"
    }
  ],
  ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
  [
    "path",
    {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      key: "13bj9a"
    }
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }]
]);

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/icons/eye.js
var Eye = createLucideIcon("Eye", [
  [
    "path",
    {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      key: "1nclc0"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/icons/key-round.js
var KeyRound = createLucideIcon("KeyRound", [
  [
    "path",
    {
      d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
      key: "1s6t7t"
    }
  ],
  ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
]);

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/icons/loader-circle.js
var LoaderCircle = createLucideIcon("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]
]);

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/icons/search.js
var Search = createLucideIcon("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);

// ../../node_modules/.pnpm/lucide-react@0.468.0_react@19.3.1/node_modules/lucide-react/dist/esm/icons/x.js
var X = createLucideIcon("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);

// ../../src/ui/controls.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var classes = (...values) => [
  ...new Set(values.filter(Boolean).join(" ").split(/\s+/).filter(Boolean))
].join(" ");
var densityClass = (density) => density && density !== "default" ? `ui-density-${density}` : void 0;
var Button = forwardRef3(
  function Button2({ variant, density, loading, className = "", children, disabled, ...props }, ref) {
    const existing = /(?:^|\s)(?:button|icon-button|text-button)(?:\s|$)/.test(
      className
    );
    const appearance = variant === "text" ? "text-button" : variant === "ghost" ? "button ui-button-ghost" : variant ? `button ${variant}` : existing ? "" : "button secondary";
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ...props,
        ref,
        "data-ui": "button",
        "aria-busy": loading || void 0,
        disabled: disabled || loading,
        className: classes(appearance, densityClass(density), className),
        children: [
          loading && /* @__PURE__ */ jsx(LoaderCircle, { size: 14, className: "spin", "aria-hidden": "true" }),
          children
        ]
      }
    );
  }
);
var IconButton = forwardRef3(
  function IconButton2({ className, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      Button,
      {
        ...props,
        ref,
        className: classes("icon-button", className)
      }
    );
  }
);
var TextButton = forwardRef3(
  function TextButton2({ className, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      Button,
      {
        ...props,
        ref,
        className: classes("text-button", className)
      }
    );
  }
);
var Action = forwardRef3(function Action2(props, ref) {
  return /* @__PURE__ */ jsx("button", { ...props, ref, "data-ui": "action" });
});
var Input = forwardRef3(function Input2({
  density,
  invalid,
  surface = "default",
  leading,
  trailing,
  passwordToggle,
  className,
  type,
  ...props
}, ref) {
  const [revealed, setRevealed] = useState(false);
  const canTogglePassword = type === "password" && !!passwordToggle;
  const resolvedType = canTogglePassword && revealed ? "text" : type;
  const decorated = !!(leading || trailing || canTogglePassword);
  const filled = surface === "filled" ? "ui-input-filled" : void 0;
  if (!decorated) {
    return /* @__PURE__ */ jsx(
      "input",
      {
        ...props,
        ref,
        type: resolvedType,
        "data-ui": "input",
        "aria-invalid": invalid || props["aria-invalid"],
        className: classes("ui-input", densityClass(density), filled, className)
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: classes(
        "ui-input-box",
        densityClass(density),
        filled,
        invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true" ? "ui-input-box-invalid" : void 0,
        props.disabled && "ui-input-box-disabled",
        className
      ),
      children: [
        leading && /* @__PURE__ */ jsx("span", { className: "ui-input-leading", "aria-hidden": "true", children: leading }),
        /* @__PURE__ */ jsx(
          "input",
          {
            ...props,
            ref,
            type: resolvedType,
            "data-ui": "input",
            "aria-invalid": invalid || props["aria-invalid"],
            className: "ui-input"
          }
        ),
        canTogglePassword && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "ui-input-toggle",
            "aria-label": revealed ? passwordToggle.hideLabel : passwordToggle.showLabel,
            "aria-pressed": revealed,
            disabled: props.disabled,
            onClick: (event) => {
              event.preventDefault();
              setRevealed((old) => !old);
            },
            children: revealed ? /* @__PURE__ */ jsx(EyeOff, { size: 15, "aria-hidden": "true" }) : /* @__PURE__ */ jsx(Eye, { size: 15, "aria-hidden": "true" })
          }
        ),
        trailing && /* @__PURE__ */ jsx("span", { className: "ui-input-trailing", children: trailing })
      ]
    }
  );
});
var NumberInput = forwardRef3(function NumberInput2(props, ref) {
  return /* @__PURE__ */ jsx(Input, { ...props, ref, type: "number" });
});
var DateInput = forwardRef3(
  function DateInput2(props, ref) {
    return /* @__PURE__ */ jsx(Input, { ...props, ref, type: "date" });
  }
);
var Checkbox = forwardRef3(
  function Checkbox2(props, ref) {
    return /* @__PURE__ */ jsx(Input, { ...props, ref, type: "checkbox" });
  }
);
var Radio = forwardRef3(
  function Radio2(props, ref) {
    return /* @__PURE__ */ jsx(Input, { ...props, ref, type: "radio" });
  }
);
var Select = forwardRef3(function Select2({ density, invalid, className, ...props }, ref) {
  return /* @__PURE__ */ jsx(
    "select",
    {
      ...props,
      ref,
      "data-ui": "select",
      "aria-invalid": invalid || props["aria-invalid"],
      className: classes("ui-select", densityClass(density), className)
    }
  );
});
var TextArea = forwardRef3(function TextArea2({ invalid, className, ...props }, ref) {
  return /* @__PURE__ */ jsx(
    "textarea",
    {
      ...props,
      ref,
      "data-ui": "textarea",
      "aria-invalid": invalid || props["aria-invalid"],
      className: classes("ui-textarea", className)
    }
  );
});
var SearchInput = forwardRef3(function SearchInput2({ containerClassName, shortcut, trailing, density, ...props }, ref) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: classes(
        "ui-search",
        densityClass(density),
        containerClassName
      ),
      children: [
        /* @__PURE__ */ jsx(Search, { size: 15, "aria-hidden": "true" }),
        /* @__PURE__ */ jsx(Input, { ...props, ref, type: props.type || "search" }),
        trailing || shortcut && /* @__PURE__ */ jsx("kbd", { "aria-hidden": "true", children: shortcut })
      ]
    }
  );
});
function Field({
  label,
  required,
  hint,
  error,
  children,
  className,
  layout,
  ...props
}) {
  const id = useId();
  const child = isValidElement(children) ? children : null;
  const describedBy = [
    child?.props["aria-describedby"],
    hint ? `${id}-hint` : "",
    error ? `${id}-error` : ""
  ].filter(Boolean).join(" ") || void 0;
  const control = child && (label != null || required || hint || error) ? cloneElement(child, {
    required: child.props.required ?? required,
    "aria-invalid": error ? true : child.props["aria-invalid"],
    "aria-describedby": describedBy,
    "aria-labelledby": child.props["aria-labelledby"] || (label != null && !child.props["aria-label"] ? `${id}-label` : void 0)
  }) : children;
  const choice = child?.type === Checkbox || child?.type === Radio;
  return /* @__PURE__ */ jsxs(
    "label",
    {
      ...props,
      className: classes(
        "field",
        layout === "stacked" && "ui-field-stacked",
        choice && "ui-field-choice",
        error && "ui-field-invalid",
        className
      ),
      children: [
        label != null && /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx("span", { id: `${id}-label`, children: label }),
          required && /* @__PURE__ */ jsx("span", { className: "required", "aria-hidden": "true", children: "*" })
        ] }),
        control,
        hint && /* @__PURE__ */ jsx("small", { id: `${id}-hint`, children: hint }),
        error && /* @__PURE__ */ jsx("small", { id: `${id}-error`, className: "ui-field-error", children: error })
      ]
    }
  );
}

// ../../node_modules/.pnpm/@radix-ui+react-dialog@1.3.1_@types+react-dom@19.3.0_@types+react@19.3.0__@types+react@_4dc34b117641e6b0d7103bbf4056ed99/node_modules/@radix-ui/react-dialog/dist/index.mjs
import * as React24 from "react";

// ../../node_modules/.pnpm/@radix-ui+primitive@1.2.0/node_modules/@radix-ui/primitive/dist/index.mjs
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var canUseDOM = !!(typeof window !== "undefined" && window.document && window.document.createElement);
function composeEventHandlers(originalEventHandler, ourEventHandler, { checkForDefaultPrevented = true } = {}) {
  return /* @__PURE__ */ __name(function handleEvent(event) {
    originalEventHandler?.(event);
    if (checkForDefaultPrevented === false || !event || !event.defaultPrevented) {
      return ourEventHandler?.(event);
    }
  }, "handleEvent");
}
__name(composeEventHandlers, "composeEventHandlers");
function getOwnerWindow(element) {
  if (!canUseDOM) {
    throw new Error("Cannot access window outside of the DOM");
  }
  return element?.ownerDocument?.defaultView ?? window;
}
__name(getOwnerWindow, "getOwnerWindow");
function getOwnerDocument(element) {
  if (!canUseDOM) {
    throw new Error("Cannot access document outside of the DOM");
  }
  return element?.ownerDocument ?? document;
}
__name(getOwnerDocument, "getOwnerDocument");
function getActiveElement(node, activeDescendant = false) {
  const { activeElement } = getOwnerDocument(node);
  if (!activeElement?.nodeName) {
    return null;
  }
  if (isFrame(activeElement) && activeElement.contentDocument) {
    return getActiveElement(activeElement.contentDocument.body, activeDescendant);
  }
  if (activeDescendant) {
    const id = activeElement.getAttribute("aria-activedescendant");
    if (id) {
      const element = getOwnerDocument(activeElement).getElementById(id);
      if (element) {
        return element;
      }
    }
  }
  return activeElement;
}
__name(getActiveElement, "getActiveElement");
function isFrame(element) {
  return element.tagName === "IFRAME";
}
__name(isFrame, "isFrame");

// ../../node_modules/.pnpm/@radix-ui+react-compose-refs@1.1.5_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-compose-refs/dist/index.mjs
import * as React from "react";
var __defProp2 = Object.defineProperty;
var __name2 = (target, value) => __defProp2(target, "name", { value, configurable: true });
function setRef(ref, value) {
  if (typeof ref === "function") {
    return ref(value);
  } else if (ref !== null && ref !== void 0) {
    ref.current = value;
  }
}
__name2(setRef, "setRef");
function composeRefs(...refs) {
  return (node) => {
    let hasCleanup = false;
    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, node);
      if (!hasCleanup && typeof cleanup == "function") {
        hasCleanup = true;
      }
      return cleanup;
    });
    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i++) {
          const cleanup = cleanups[i];
          if (typeof cleanup == "function") {
            cleanup();
          } else {
            setRef(refs[i], null);
          }
        }
      };
    }
  };
}
__name2(composeRefs, "composeRefs");
function useComposedRefs(...refs) {
  return React.useCallback(composeRefs(...refs), refs);
}
__name2(useComposedRefs, "useComposedRefs");

// ../../node_modules/.pnpm/@radix-ui+react-context@1.3.0_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-context/dist/index.mjs
import * as React2 from "react";
import { jsx as jsx2 } from "react/jsx-runtime";
var __defProp3 = Object.defineProperty;
var __name3 = (target, value) => __defProp3(target, "name", { value, configurable: true });
// @__NO_SIDE_EFFECTS__
function createContext2(rootComponentName, defaultContext) {
  const Context = React2.createContext(defaultContext);
  Context.displayName = rootComponentName + "Context";
  const Provider = /* @__PURE__ */ __name3((props) => {
    const { children, ...context } = props;
    const value = React2.useMemo(() => context, Object.values(context));
    return /* @__PURE__ */ jsx2(Context.Provider, { value, children });
  }, "Provider");
  Provider.displayName = rootComponentName + "Provider";
  function useContext22(consumerName, options = {}) {
    const { optional = false } = options;
    const context = React2.useContext(Context);
    if (context) return context;
    if (defaultContext !== void 0) return defaultContext;
    if (optional) return void 0;
    throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
  }
  __name3(useContext22, "useContext");
  return [Provider, useContext22];
}
__name3(createContext2, "createContext");
// @__NO_SIDE_EFFECTS__
function createContextScope(scopeName, createContextScopeDeps = []) {
  let defaultContexts = [];
  function createContext32(rootComponentName, defaultContext) {
    const BaseContext = React2.createContext(defaultContext);
    BaseContext.displayName = rootComponentName + "Context";
    const index = defaultContexts.length;
    defaultContexts = [...defaultContexts, defaultContext];
    const Provider = /* @__PURE__ */ __name3((props) => {
      const { scope, children, ...context } = props;
      const Context = scope?.[scopeName]?.[index] || BaseContext;
      const value = React2.useMemo(() => context, Object.values(context));
      return /* @__PURE__ */ jsx2(Context.Provider, { value, children });
    }, "Provider");
    Provider.displayName = rootComponentName + "Provider";
    function useContext22(consumerName, scope, options = {}) {
      const { optional = false } = options;
      const Context = scope?.[scopeName]?.[index] || BaseContext;
      const context = React2.useContext(Context);
      if (context) return context;
      if (defaultContext !== void 0) return defaultContext;
      if (optional) return void 0;
      throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
    }
    __name3(useContext22, "useContext");
    return [Provider, useContext22];
  }
  __name3(createContext32, "createContext");
  const createScope = /* @__PURE__ */ __name3(() => {
    const scopeContexts = defaultContexts.map((defaultContext) => {
      return React2.createContext(defaultContext);
    });
    return /* @__PURE__ */ __name3(function useScope(scope) {
      const contexts = scope?.[scopeName] || scopeContexts;
      return React2.useMemo(
        () => ({ [`__scope${scopeName}`]: { ...scope, [scopeName]: contexts } }),
        [scope, contexts]
      );
    }, "useScope");
  }, "createScope");
  createScope.scopeName = scopeName;
  return [createContext32, composeContextScopes(createScope, ...createContextScopeDeps)];
}
__name3(createContextScope, "createContextScope");
function composeContextScopes(...scopes) {
  const baseScope = scopes[0];
  if (scopes.length === 1) return baseScope;
  const createScope = /* @__PURE__ */ __name3(() => {
    const scopeHooks = scopes.map((createScope2) => ({
      useScope: createScope2(),
      scopeName: createScope2.scopeName
    }));
    return /* @__PURE__ */ __name3(function useComposedScopes(overrideScopes) {
      const nextScopes = scopeHooks.reduce((nextScopes2, { useScope, scopeName }) => {
        const scopeProps = useScope(overrideScopes);
        const currentScope = scopeProps[`__scope${scopeName}`];
        return { ...nextScopes2, ...currentScope };
      }, {});
      return React2.useMemo(() => ({ [`__scope${baseScope.scopeName}`]: nextScopes }), [nextScopes]);
    }, "useComposedScopes");
  }, "createScope");
  createScope.scopeName = baseScope.scopeName;
  return createScope;
}
__name3(composeContextScopes, "composeContextScopes");

// ../../node_modules/.pnpm/@radix-ui+react-id@1.1.4_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-id/dist/index.mjs
import * as React4 from "react";

// ../../node_modules/.pnpm/@radix-ui+react-use-layout-effect@1.1.4_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
import * as React3 from "react";
var useLayoutEffect2 = globalThis?.document ? React3.useLayoutEffect : () => {
};

// ../../node_modules/.pnpm/@radix-ui+react-id@1.1.4_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-id/dist/index.mjs
var __defProp4 = Object.defineProperty;
var __name4 = (target, value) => __defProp4(target, "name", { value, configurable: true });
var useReactId = React4[" useId ".trim().toString()] || (() => void 0);
var count = 0;
function useId2(deterministicId) {
  const [id, setId] = React4.useState(useReactId());
  useLayoutEffect2(() => {
    if (!deterministicId) setId((reactId) => reactId ?? String(count++));
  }, [deterministicId]);
  return deterministicId || (id ? `radix-${id}` : "");
}
__name4(useId2, "useId");

// ../../node_modules/.pnpm/@radix-ui+react-use-controllable-state@1.3.0_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
import * as React6 from "react";

// ../../node_modules/.pnpm/@radix-ui+primitive@1.2.0/node_modules/@radix-ui/primitive/dist/internal/is-development.false.mjs
var IS_DEVELOPMENT = false;

// ../../node_modules/.pnpm/@radix-ui+react-use-controllable-state@1.3.0_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
import * as React22 from "react";

// ../../node_modules/.pnpm/@radix-ui+react-use-effect-event@0.0.5_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
import * as React5 from "react";
var __defProp5 = Object.defineProperty;
var __name5 = (target, value) => __defProp5(target, "name", { value, configurable: true });
var useReactEffectEvent = React5[" useEffectEvent ".trim().toString()];
var useReactInsertionEffect = React5[" useInsertionEffect ".trim().toString()];
function useEffectEvent(callback) {
  if (typeof useReactEffectEvent === "function") {
    return useReactEffectEvent(callback);
  }
  const ref = React5.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  if (typeof useReactInsertionEffect === "function") {
    useReactInsertionEffect(() => {
      ref.current = callback;
    });
  } else {
    useLayoutEffect2(() => {
      ref.current = callback;
    });
  }
  return React5.useMemo(() => ((...args) => ref.current?.(...args)), []);
}
__name5(useEffectEvent, "useEffectEvent");

// ../../node_modules/.pnpm/@radix-ui+react-use-controllable-state@1.3.0_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var __defProp6 = Object.defineProperty;
var __name6 = (target, value) => __defProp6(target, "name", { value, configurable: true });
var useInsertionEffect = React6[" useInsertionEffect ".trim().toString()] || useLayoutEffect2;
function useControllableState({
  prop,
  defaultProp,
  onChange = /* @__PURE__ */ __name6(() => {
  }, "onChange"),
  caller
}) {
  const [uncontrolledProp, setUncontrolledProp, onChangeRef] = useUncontrolledState({
    defaultProp,
    onChange
  });
  const isControlled = prop !== void 0;
  const value = isControlled ? prop : uncontrolledProp;
  if (IS_DEVELOPMENT) {
    const isControlledRef = React6.useRef(prop !== void 0);
    React6.useEffect(() => {
      const wasControlled = isControlledRef.current;
      if (wasControlled !== isControlled) {
        const from = wasControlled ? "controlled" : "uncontrolled";
        const to = isControlled ? "controlled" : "uncontrolled";
        console.warn(
          `${caller} is changing from ${from} to ${to}. Components should not switch from controlled to uncontrolled (or vice versa). Decide between using a controlled or uncontrolled value for the lifetime of the component.`
        );
      }
      isControlledRef.current = isControlled;
    }, [isControlled, caller]);
  }
  const setValue = React6.useCallback(
    (nextValue) => {
      if (isControlled) {
        const value2 = isFunction(nextValue) ? nextValue(prop) : nextValue;
        if (value2 !== prop) {
          onChangeRef.current?.(value2);
        }
      } else {
        setUncontrolledProp(nextValue);
      }
    },
    [isControlled, prop, setUncontrolledProp, onChangeRef]
  );
  return [value, setValue];
}
__name6(useControllableState, "useControllableState");
function useUncontrolledState({
  defaultProp,
  onChange
}) {
  const [value, setValue] = React6.useState(defaultProp);
  const prevValueRef = React6.useRef(value);
  const onChangeRef = React6.useRef(onChange);
  useInsertionEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  React6.useEffect(() => {
    if (prevValueRef.current !== value) {
      onChangeRef.current?.(value);
      prevValueRef.current = value;
    }
  }, [value, prevValueRef]);
  return [value, setValue, onChangeRef];
}
__name6(useUncontrolledState, "useUncontrolledState");
function isFunction(value) {
  return typeof value === "function";
}
__name6(isFunction, "isFunction");
var SYNC_STATE = Symbol("RADIX:SYNC_STATE");
function useControllableStateReducer(reducer, userArgs, initialArg, init) {
  const { prop: controlledState, defaultProp, onChange: onChangeProp, caller } = userArgs;
  const isControlled = controlledState !== void 0;
  const onChange = useEffectEvent(onChangeProp);
  if (IS_DEVELOPMENT) {
    const isControlledRef = React22.useRef(controlledState !== void 0);
    React22.useEffect(() => {
      const wasControlled = isControlledRef.current;
      if (wasControlled !== isControlled) {
        const from = wasControlled ? "controlled" : "uncontrolled";
        const to = isControlled ? "controlled" : "uncontrolled";
        console.warn(
          `${caller} is changing from ${from} to ${to}. Components should not switch from controlled to uncontrolled (or vice versa). Decide between using a controlled or uncontrolled value for the lifetime of the component.`
        );
      }
      isControlledRef.current = isControlled;
    }, [isControlled, caller]);
  }
  const args = [{ ...initialArg, state: defaultProp }];
  if (init) {
    args.push(init);
  }
  const [internalState, dispatch] = React22.useReducer(
    (state2, action) => {
      if (action.type === SYNC_STATE) {
        return { ...state2, state: action.state };
      }
      const next = reducer(state2, action);
      if (isControlled && !Object.is(next.state, state2.state)) {
        onChange(next.state);
      }
      return next;
    },
    ...args
  );
  const uncontrolledState = internalState.state;
  const prevValueRef = React22.useRef(uncontrolledState);
  React22.useEffect(() => {
    if (prevValueRef.current !== uncontrolledState) {
      prevValueRef.current = uncontrolledState;
      if (!isControlled) {
        onChange(uncontrolledState);
      }
    }
  }, [uncontrolledState, prevValueRef, isControlled]);
  const state = React22.useMemo(() => {
    const isControlled2 = controlledState !== void 0;
    if (isControlled2) {
      return { ...internalState, state: controlledState };
    }
    return internalState;
  }, [internalState, controlledState]);
  React22.useEffect(() => {
    if (isControlled && !Object.is(controlledState, internalState.state)) {
      dispatch({ type: SYNC_STATE, state: controlledState });
    }
  }, [controlledState, internalState.state, isControlled]);
  return [state, dispatch];
}
__name6(useControllableStateReducer, "useControllableStateReducer");

// ../../node_modules/.pnpm/@radix-ui+react-dismissable-layer@1.2.1_@types+react-dom@19.3.0_@types+react@19.3.0__@t_aa9a2defeade16af3bdfd2945af978c3/node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
import * as React10 from "react";

// ../../node_modules/.pnpm/@radix-ui+react-primitive@2.2.0_@types+react-dom@19.3.0_@types+react@19.3.0__@types+rea_8110221bfe749bbb617b2ef4d8402995/node_modules/@radix-ui/react-primitive/dist/index.mjs
import * as React8 from "react";
import * as ReactDOM from "react-dom";

// ../../node_modules/.pnpm/@radix-ui+react-slot@1.5.0_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-slot/dist/index.mjs
import * as React7 from "react";
var __defProp7 = Object.defineProperty;
var __name7 = (target, value) => __defProp7(target, "name", { value, configurable: true });
// @__NO_SIDE_EFFECTS__
function createSlot(ownerName) {
  const Slot2 = React7.forwardRef((props, forwardedRef) => {
    let { children, ...slotProps } = props;
    let slottableElement = null;
    let hasSlottable = false;
    const newChildren = [];
    children = useUnwrappedLazy(children);
    React7.Children.forEach(children, (maybeSlottable) => {
      if (isSlottable(maybeSlottable)) {
        hasSlottable = true;
        const slottable = maybeSlottable;
        let child = "child" in slottable.props ? slottable.props.child : slottable.props.children;
        while (isLazyComponent(child) && typeof use === "function") {
          child = use(child._payload);
        }
        slottableElement = getSlottableElementFromSlottable(slottable, child);
        newChildren.push(slottableElement?.props?.children);
      } else {
        newChildren.push(maybeSlottable);
      }
    });
    if (slottableElement) {
      slottableElement = React7.cloneElement(slottableElement, void 0, newChildren);
    } else if (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !hasSlottable && React7.Children.count(children) === 1 && React7.isValidElement(children)
    ) {
      slottableElement = children;
    }
    const slottableElementRef = slottableElement ? getElementRef(slottableElement) : void 0;
    const composedRef = useComposedRefs(forwardedRef, slottableElementRef);
    if (!slottableElement) {
      if (children || children === 0) {
        throw new Error(
          hasSlottable ? createSlottableError(ownerName) : createSlotError(ownerName)
        );
      }
      return children;
    }
    const mergedProps = mergeProps(slotProps, slottableElement.props ?? {});
    if (slottableElement.type !== React7.Fragment) {
      mergedProps.ref = forwardedRef ? composedRef : slottableElementRef;
    }
    return React7.cloneElement(slottableElement, mergedProps);
  });
  Slot2.displayName = `${ownerName}.Slot`;
  return Slot2;
}
__name7(createSlot, "createSlot");
var SLOTTABLE_IDENTIFIER = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function createSlottable(ownerName) {
  const Slottable2 = /* @__PURE__ */ __name7((props) => "child" in props ? props.children(props.child) : props.children, "Slottable");
  Slottable2.displayName = `${ownerName}.Slottable`;
  Slottable2.__radixId = SLOTTABLE_IDENTIFIER;
  return Slottable2;
}
__name7(createSlottable, "createSlottable");
var getSlottableElementFromSlottable = /* @__PURE__ */ __name7((slottable, child) => {
  if ("child" in slottable.props) {
    if (!React7.isValidElement(child)) return null;
    return React7.cloneElement(child, void 0, slottable.props.children(child.props.children));
  }
  return React7.isValidElement(child) ? child : null;
}, "getSlottableElementFromSlottable");
function mergeProps(slotProps, childProps) {
  const overrideProps = { ...childProps };
  for (const propName in childProps) {
    const slotPropValue = slotProps[propName];
    const childPropValue = childProps[propName];
    const isHandler = /^on[A-Z]/.test(propName);
    if (isHandler) {
      if (slotPropValue && childPropValue) {
        overrideProps[propName] = (...args) => {
          const result = childPropValue(...args);
          slotPropValue(...args);
          return result;
        };
      } else if (slotPropValue) {
        overrideProps[propName] = slotPropValue;
      }
    } else if (propName === "style") {
      overrideProps[propName] = { ...slotPropValue, ...childPropValue };
    } else if (propName === "className") {
      overrideProps[propName] = [slotPropValue, childPropValue].filter(Boolean).join(" ");
    } else if (propName === "aria-describedby") {
      overrideProps[propName] = concatAriaDescribedby(childPropValue, slotPropValue);
    }
  }
  return { ...slotProps, ...overrideProps };
}
__name7(mergeProps, "mergeProps");
function getElementRef(element) {
  let getter = Object.getOwnPropertyDescriptor(element.props, "ref")?.get;
  let mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
  if (mayWarn) {
    return element.ref;
  }
  getter = Object.getOwnPropertyDescriptor(element, "ref")?.get;
  mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
  if (mayWarn) {
    return element.props.ref;
  }
  return element.props.ref || element.ref;
}
__name7(getElementRef, "getElementRef");
function isSlottable(child) {
  return React7.isValidElement(child) && typeof child.type === "function" && "__radixId" in child.type && child.type.__radixId === SLOTTABLE_IDENTIFIER;
}
__name7(isSlottable, "isSlottable");
var REACT_LAZY_TYPE = Symbol.for("react.lazy");
function isLazyComponent(element) {
  return element != null && typeof element === "object" && "$$typeof" in element && element.$$typeof === REACT_LAZY_TYPE && "_payload" in element && isPromiseLike(element._payload);
}
__name7(isLazyComponent, "isLazyComponent");
function isPromiseLike(value) {
  return typeof value === "object" && value !== null && "then" in value;
}
__name7(isPromiseLike, "isPromiseLike");
function useUnwrappedLazy(value) {
  let unwrapped = value;
  while (isLazyComponent(unwrapped) && typeof use === "function") {
    unwrapped = use(unwrapped._payload);
  }
  return unwrapped;
}
__name7(useUnwrappedLazy, "useUnwrappedLazy");
function concatAriaDescribedby(...values) {
  const ids = /* @__PURE__ */ new Set();
  for (const value of values) {
    if (typeof value !== "string") continue;
    for (const id of String(value).trim().split(/\s+/)) {
      if (id) ids.add(id);
    }
  }
  return ids.size > 0 ? Array.from(ids).join(" ") : void 0;
}
__name7(concatAriaDescribedby, "concatAriaDescribedby");
var createSlotError = /* @__PURE__ */ __name7((ownerName) => {
  return `${ownerName} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`;
}, "createSlotError");
var createSlottableError = /* @__PURE__ */ __name7((ownerName) => {
  return `${ownerName} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`;
}, "createSlottableError");
var use = React7[" use ".trim().toString()];

// ../../node_modules/.pnpm/@radix-ui+react-primitive@2.2.0_@types+react-dom@19.3.0_@types+react@19.3.0__@types+rea_8110221bfe749bbb617b2ef4d8402995/node_modules/@radix-ui/react-primitive/dist/index.mjs
import { jsx as jsx3 } from "react/jsx-runtime";
var __defProp8 = Object.defineProperty;
var __name8 = (target, value) => __defProp8(target, "name", { value, configurable: true });
var NODES = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
];
var Primitive = NODES.reduce((primitive, node) => {
  const Slot2 = createSlot(`Primitive.${node}`);
  const Node2 = React8.forwardRef((props, forwardedRef) => {
    const { asChild, ...primitiveProps } = props;
    const Comp = asChild ? Slot2 : node;
    if (typeof window !== "undefined") {
      window[Symbol.for("radix-ui")] = true;
    }
    return /* @__PURE__ */ jsx3(Comp, { ...primitiveProps, ref: forwardedRef });
  });
  Node2.displayName = `Primitive.${node}`;
  return { ...primitive, [node]: Node2 };
}, {});
function dispatchDiscreteCustomEvent(target, event) {
  if (target) ReactDOM.flushSync(() => target.dispatchEvent(event));
}
__name8(dispatchDiscreteCustomEvent, "dispatchDiscreteCustomEvent");

// ../../node_modules/.pnpm/@radix-ui+react-use-callback-ref@1.1.5_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
import * as React9 from "react";
var __defProp9 = Object.defineProperty;
var __name9 = (target, value) => __defProp9(target, "name", { value, configurable: true });
var useReactInsertionEffect2 = React9[" useInsertionEffect ".trim().toString()];
function useCallbackRef(callback) {
  const callbackRef = React9.useRef(callback);
  if (typeof useReactInsertionEffect2 === "function") {
    useReactInsertionEffect2(() => {
      callbackRef.current = callback;
    });
  } else {
    useLayoutEffect2(() => {
      callbackRef.current = callback;
    });
  }
  return React9.useMemo(() => ((...args) => callbackRef.current?.(...args)), []);
}
__name9(useCallbackRef, "useCallbackRef");

// ../../node_modules/.pnpm/@radix-ui+react-dismissable-layer@1.2.1_@types+react-dom@19.3.0_@types+react@19.3.0__@t_aa9a2defeade16af3bdfd2945af978c3/node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
import { jsx as jsx4 } from "react/jsx-runtime";
var __defProp10 = Object.defineProperty;
var __name10 = (target, value) => __defProp10(target, "name", { value, configurable: true });
var CONTEXT_UPDATE = "dismissableLayer.update";
var POINTER_DOWN_OUTSIDE = "dismissableLayer.pointerDownOutside";
var FOCUS_OUTSIDE = "dismissableLayer.focusOutside";
var originalBodyPointerEvents;
var DismissableLayerContext = React10.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
});
var DismissableLayer = /* @__PURE__ */ React10.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ __name10(function DismissableLayer2(props, forwardedRef) {
    const {
      disableOutsidePointerEvents = false,
      deferPointerDownOutside = false,
      onEscapeKeyDown,
      onPointerDownOutside,
      onFocusOutside,
      onInteractOutside,
      onDismiss,
      ...layerProps
    } = props;
    const context = React10.useContext(DismissableLayerContext);
    const [node, setNode] = React10.useState(null);
    const ownerDocument = node?.ownerDocument ?? globalThis?.document;
    const [, force] = React10.useState({});
    const composedRefs = useComposedRefs(forwardedRef, setNode);
    const layers = Array.from(context.layers);
    const [highestLayerWithOutsidePointerEventsDisabled] = [
      ...context.layersWithOutsidePointerEventsDisabled
    ].slice(-1);
    const highestLayerWithOutsidePointerEventsDisabledIndex = highestLayerWithOutsidePointerEventsDisabled ? layers.indexOf(highestLayerWithOutsidePointerEventsDisabled) : -1;
    const index = node ? layers.indexOf(node) : -1;
    const isBodyPointerEventsDisabled = context.layersWithOutsidePointerEventsDisabled.size > 0;
    const isPointerEventsEnabled = index >= highestLayerWithOutsidePointerEventsDisabledIndex;
    const isDeferredPointerDownOutsideRef = React10.useRef(false);
    const pointerDownOutside = usePointerDownOutside(
      (event) => {
        onPointerDownOutside?.(event);
        onInteractOutside?.(event);
        if (!event.defaultPrevented) onDismiss?.();
      },
      {
        ownerDocument,
        deferPointerDownOutside,
        isDeferredPointerDownOutsideRef,
        dismissableSurfaces: context.dismissableSurfaces,
        shouldHandlePointerDownOutside: React10.useCallback(
          (target) => {
            if (!(target instanceof Node)) {
              return false;
            }
            const isPointerDownOnBranch = [...context.branches].some(
              (branch) => branch.contains(target)
            );
            return isPointerEventsEnabled && !isPointerDownOnBranch;
          },
          [context.branches, isPointerEventsEnabled]
        )
      }
    );
    const focusOutside = useFocusOutside((event) => {
      if (deferPointerDownOutside && isDeferredPointerDownOutsideRef.current) {
        return;
      }
      const target = event.target;
      const isFocusInBranch = [...context.branches].some((branch) => branch.contains(target));
      if (isFocusInBranch) return;
      onFocusOutside?.(event);
      onInteractOutside?.(event);
      if (!event.defaultPrevented) onDismiss?.();
    }, ownerDocument);
    const isHighestLayer = node ? index === layers.length - 1 : false;
    const handleKeyDown = useCallbackRef((event) => {
      if (event.key !== "Escape") {
        return;
      }
      onEscapeKeyDown?.(event);
      if (!event.defaultPrevented && onDismiss) {
        event.preventDefault();
        onDismiss();
      }
    });
    React10.useEffect(() => {
      if (!isHighestLayer) {
        return;
      }
      ownerDocument.addEventListener("keydown", handleKeyDown, { capture: true });
      return () => ownerDocument.removeEventListener("keydown", handleKeyDown, { capture: true });
    }, [ownerDocument, isHighestLayer, handleKeyDown]);
    React10.useEffect(() => {
      if (!node) return;
      if (disableOutsidePointerEvents) {
        if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
          originalBodyPointerEvents = ownerDocument.body.style.pointerEvents;
          ownerDocument.body.style.pointerEvents = "none";
        }
        context.layersWithOutsidePointerEventsDisabled.add(node);
      }
      context.layers.add(node);
      dispatchUpdate();
      return () => {
        if (disableOutsidePointerEvents) {
          context.layersWithOutsidePointerEventsDisabled.delete(node);
          if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
            ownerDocument.body.style.pointerEvents = originalBodyPointerEvents;
          }
        }
      };
    }, [node, ownerDocument, disableOutsidePointerEvents, context]);
    React10.useEffect(() => {
      return () => {
        if (!node) return;
        context.layers.delete(node);
        context.layersWithOutsidePointerEventsDisabled.delete(node);
        dispatchUpdate();
      };
    }, [node, context]);
    React10.useEffect(() => {
      const handleUpdate = /* @__PURE__ */ __name10(() => force({}), "handleUpdate");
      document.addEventListener(CONTEXT_UPDATE, handleUpdate);
      return () => document.removeEventListener(CONTEXT_UPDATE, handleUpdate);
    }, []);
    return /* @__PURE__ */ jsx4(
      Primitive.div,
      {
        ...layerProps,
        ref: composedRefs,
        style: {
          pointerEvents: isBodyPointerEventsDisabled ? isPointerEventsEnabled ? "auto" : "none" : void 0,
          ...props.style
        },
        onFocusCapture: composeEventHandlers(props.onFocusCapture, focusOutside.onFocusCapture),
        onBlurCapture: composeEventHandlers(props.onBlurCapture, focusOutside.onBlurCapture),
        onPointerDownCapture: composeEventHandlers(
          props.onPointerDownCapture,
          pointerDownOutside.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
);
function useDismissableLayerSurface() {
  const context = React10.useContext(DismissableLayerContext);
  const [node, setNode] = React10.useState(null);
  React10.useEffect(() => {
    if (!node) {
      return;
    }
    context.dismissableSurfaces.add(node);
    return () => {
      context.dismissableSurfaces.delete(node);
    };
  }, [node, context.dismissableSurfaces]);
  return setNode;
}
__name10(useDismissableLayerSurface, "useDismissableLayerSurface");
var IS_TRUE = /* @__PURE__ */ __name10(() => true, "IS_TRUE");
function usePointerDownOutside(onPointerDownOutside, args) {
  const {
    ownerDocument = globalThis?.document,
    deferPointerDownOutside = false,
    isDeferredPointerDownOutsideRef,
    dismissableSurfaces,
    shouldHandlePointerDownOutside = IS_TRUE
  } = args;
  const handlePointerDownOutside = useCallbackRef(onPointerDownOutside);
  const isPointerInsideReactTreeRef = React10.useRef(false);
  const isPointerDownOutsideRef = React10.useRef(false);
  const interceptedOutsideInteractionEventsRef = React10.useRef(/* @__PURE__ */ new Map());
  const handleClickRef = React10.useRef(() => {
  });
  React10.useEffect(() => {
    function resetOutsideInteraction() {
      isPointerDownOutsideRef.current = false;
      isDeferredPointerDownOutsideRef.current = false;
      interceptedOutsideInteractionEventsRef.current.clear();
    }
    __name10(resetOutsideInteraction, "resetOutsideInteraction");
    function isOutsideInteractionIntercepted() {
      return Array.from(interceptedOutsideInteractionEventsRef.current.values()).some(Boolean);
    }
    __name10(isOutsideInteractionIntercepted, "isOutsideInteractionIntercepted");
    function handleInteractionCapture(event) {
      if (!isPointerDownOutsideRef.current) {
        return;
      }
      const target = event.target;
      const isDismissableSurface = target instanceof Node && [...dismissableSurfaces].some((surface) => surface.contains(target));
      if (!isDismissableSurface) {
        interceptedOutsideInteractionEventsRef.current.set(event.type, true);
      }
      if (event.type === "click") {
        window.setTimeout(() => {
          if (isPointerDownOutsideRef.current) {
            handleClickRef.current();
          }
        }, 0);
      }
    }
    __name10(handleInteractionCapture, "handleInteractionCapture");
    function handleInteractionBubble(event) {
      if (isPointerDownOutsideRef.current) {
        interceptedOutsideInteractionEventsRef.current.set(event.type, false);
      }
    }
    __name10(handleInteractionBubble, "handleInteractionBubble");
    const handlePointerDown = /* @__PURE__ */ __name10((event) => {
      if (event.target && !isPointerInsideReactTreeRef.current) {
        let handleAndDispatchPointerDownOutsideEvent2 = function() {
          ownerDocument.removeEventListener("click", handleClickRef.current);
          const wasOutsideInteractionIntercepted = isOutsideInteractionIntercepted();
          resetOutsideInteraction();
          if (!wasOutsideInteractionIntercepted) {
            handleAndDispatchCustomEvent(
              POINTER_DOWN_OUTSIDE,
              handlePointerDownOutside,
              eventDetail,
              { discrete: true }
            );
          }
        };
        var handleAndDispatchPointerDownOutsideEvent = handleAndDispatchPointerDownOutsideEvent2;
        __name10(handleAndDispatchPointerDownOutsideEvent2, "handleAndDispatchPointerDownOutsideEvent");
        if (!shouldHandlePointerDownOutside(event.target)) {
          ownerDocument.removeEventListener("click", handleClickRef.current);
          resetOutsideInteraction();
          isPointerInsideReactTreeRef.current = false;
          return;
        }
        const eventDetail = { originalEvent: event };
        isPointerDownOutsideRef.current = true;
        isDeferredPointerDownOutsideRef.current = deferPointerDownOutside && event.button === 0;
        interceptedOutsideInteractionEventsRef.current.clear();
        if (!deferPointerDownOutside || event.button !== 0) {
          handleAndDispatchPointerDownOutsideEvent2();
        } else {
          ownerDocument.removeEventListener("click", handleClickRef.current);
          handleClickRef.current = handleAndDispatchPointerDownOutsideEvent2;
          ownerDocument.addEventListener("click", handleClickRef.current, { once: true });
        }
      } else {
        ownerDocument.removeEventListener("click", handleClickRef.current);
        resetOutsideInteraction();
      }
      isPointerInsideReactTreeRef.current = false;
    }, "handlePointerDown");
    const outsideInteractionEvents = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const eventName of outsideInteractionEvents) {
      ownerDocument.addEventListener(eventName, handleInteractionCapture, true);
      ownerDocument.addEventListener(eventName, handleInteractionBubble);
    }
    const timerId = window.setTimeout(() => {
      ownerDocument.addEventListener("pointerdown", handlePointerDown);
    }, 0);
    return () => {
      window.clearTimeout(timerId);
      ownerDocument.removeEventListener("pointerdown", handlePointerDown);
      ownerDocument.removeEventListener("click", handleClickRef.current);
      for (const eventName of outsideInteractionEvents) {
        ownerDocument.removeEventListener(eventName, handleInteractionCapture, true);
        ownerDocument.removeEventListener(eventName, handleInteractionBubble);
      }
    };
  }, [
    ownerDocument,
    handlePointerDownOutside,
    deferPointerDownOutside,
    isDeferredPointerDownOutsideRef,
    dismissableSurfaces,
    shouldHandlePointerDownOutside
  ]);
  return {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ __name10(() => isPointerInsideReactTreeRef.current = true, "onPointerDownCapture")
  };
}
__name10(usePointerDownOutside, "usePointerDownOutside");
function useFocusOutside(onFocusOutside, ownerDocument = globalThis?.document) {
  const handleFocusOutside = useCallbackRef(onFocusOutside);
  const isFocusInsideReactTreeRef = React10.useRef(false);
  React10.useEffect(() => {
    const handleFocus = /* @__PURE__ */ __name10((event) => {
      if (event.target && !isFocusInsideReactTreeRef.current) {
        const eventDetail = { originalEvent: event };
        handleAndDispatchCustomEvent(FOCUS_OUTSIDE, handleFocusOutside, eventDetail, {
          discrete: false
        });
      }
    }, "handleFocus");
    ownerDocument.addEventListener("focusin", handleFocus);
    return () => ownerDocument.removeEventListener("focusin", handleFocus);
  }, [ownerDocument, handleFocusOutside]);
  return {
    onFocusCapture: /* @__PURE__ */ __name10(() => isFocusInsideReactTreeRef.current = true, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ __name10(() => isFocusInsideReactTreeRef.current = false, "onBlurCapture")
  };
}
__name10(useFocusOutside, "useFocusOutside");
function dispatchUpdate() {
  const event = new CustomEvent(CONTEXT_UPDATE);
  document.dispatchEvent(event);
}
__name10(dispatchUpdate, "dispatchUpdate");
function handleAndDispatchCustomEvent(name, handler, detail, { discrete }) {
  const target = detail.originalEvent.target;
  const event = new CustomEvent(name, { bubbles: false, cancelable: true, detail });
  if (handler) target.addEventListener(name, handler, { once: true });
  if (discrete) {
    dispatchDiscreteCustomEvent(target, event);
  } else {
    target.dispatchEvent(event);
  }
}
__name10(handleAndDispatchCustomEvent, "handleAndDispatchCustomEvent");

// ../../node_modules/.pnpm/@radix-ui+react-focus-scope@1.3.1_@types+react-dom@19.3.0_@types+react@19.3.0__@types+r_6d7db95e6b4b16578fd42789685673fa/node_modules/@radix-ui/react-focus-scope/dist/index.mjs
import * as React11 from "react";
import { jsx as jsx5 } from "react/jsx-runtime";
var __defProp11 = Object.defineProperty;
var __name11 = (target, value) => __defProp11(target, "name", { value, configurable: true });
var AUTOFOCUS_ON_MOUNT = "focusScope.autoFocusOnMount";
var AUTOFOCUS_ON_UNMOUNT = "focusScope.autoFocusOnUnmount";
var EVENT_OPTIONS = { bubbles: false, cancelable: true };
var FocusScope = /* @__PURE__ */ React11.forwardRef(
  /* @__PURE__ */ __name11(function FocusScope2(props, forwardedRef) {
    const {
      loop = false,
      trapped = false,
      branches,
      onMountAutoFocus: onMountAutoFocusProp,
      onUnmountAutoFocus: onUnmountAutoFocusProp,
      ...scopeProps
    } = props;
    const [container, setContainer] = React11.useState(null);
    const onMountAutoFocus = useCallbackRef(onMountAutoFocusProp);
    const onUnmountAutoFocus = useCallbackRef(onUnmountAutoFocusProp);
    const lastFocusedElementRef = React11.useRef(null);
    const composedRefs = useComposedRefs(forwardedRef, setContainer);
    const branchesRef = React11.useRef(branches);
    React11.useEffect(() => {
      branchesRef.current = branches;
    });
    const isTargetInScope = React11.useCallback(
      (target) => {
        if (!target) return false;
        if (container?.contains(target)) return true;
        return Boolean(branchesRef.current?.some((branch) => branch.contains(target)));
      },
      [container]
    );
    const focusScope = React11.useRef({
      paused: false,
      pause() {
        this.paused = true;
      },
      resume() {
        this.paused = false;
      }
    }).current;
    React11.useEffect(() => {
      if (trapped) {
        let handleFocusIn2 = function(event) {
          if (focusScope.paused || !container) return;
          const target = event.target;
          if (isTargetInScope(target)) {
            lastFocusedElementRef.current = target;
          } else {
            focus(lastFocusedElementRef.current, { select: true });
          }
        }, handleFocusOut2 = function(event) {
          if (focusScope.paused || !container) return;
          const relatedTarget = event.relatedTarget;
          if (relatedTarget === null) return;
          if (!isTargetInScope(relatedTarget)) {
            focus(lastFocusedElementRef.current, { select: true });
          }
        }, handleMutations2 = function(mutations) {
          const focusedElement = document.activeElement;
          if (focusedElement !== document.body) return;
          for (const mutation of mutations) {
            if (mutation.removedNodes.length > 0) focus(container);
          }
        };
        var handleFocusIn = handleFocusIn2, handleFocusOut = handleFocusOut2, handleMutations = handleMutations2;
        __name11(handleFocusIn2, "handleFocusIn");
        __name11(handleFocusOut2, "handleFocusOut");
        __name11(handleMutations2, "handleMutations");
        document.addEventListener("focusin", handleFocusIn2);
        document.addEventListener("focusout", handleFocusOut2);
        const mutationObserver = new MutationObserver(handleMutations2);
        if (container) mutationObserver.observe(container, { childList: true, subtree: true });
        return () => {
          document.removeEventListener("focusin", handleFocusIn2);
          document.removeEventListener("focusout", handleFocusOut2);
          mutationObserver.disconnect();
        };
      }
    }, [trapped, container, focusScope.paused, isTargetInScope]);
    React11.useEffect(() => {
      if (container) {
        focusScopesStack.add(focusScope);
        const previouslyFocusedElement = document.activeElement;
        const hasFocusedCandidate = container.contains(previouslyFocusedElement);
        if (!hasFocusedCandidate) {
          const mountEvent = new CustomEvent(AUTOFOCUS_ON_MOUNT, EVENT_OPTIONS);
          container.addEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
          container.dispatchEvent(mountEvent);
          if (!mountEvent.defaultPrevented) {
            focusFirst(removeLinks(getTabbableCandidates(container)), { select: true });
            if (document.activeElement === previouslyFocusedElement) {
              focus(container);
            }
          }
        }
        return () => {
          container.removeEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
          const ownerDocument = container.ownerDocument;
          const UnmountEvent = CustomEvent;
          setTimeout(() => {
            const unmountEvent = new UnmountEvent(AUTOFOCUS_ON_UNMOUNT, EVENT_OPTIONS);
            container.addEventListener(AUTOFOCUS_ON_UNMOUNT, onUnmountAutoFocus);
            container.dispatchEvent(unmountEvent);
            if (!unmountEvent.defaultPrevented) {
              focus(previouslyFocusedElement ?? ownerDocument.body, { select: true });
            }
            container.removeEventListener(AUTOFOCUS_ON_UNMOUNT, onUnmountAutoFocus);
            focusScopesStack.remove(focusScope);
          }, 0);
        };
      }
    }, [container, onMountAutoFocus, onUnmountAutoFocus, focusScope]);
    const handleKeyDown = React11.useCallback(
      (event) => {
        if (!loop && !trapped) return;
        if (focusScope.paused) return;
        const isTabKey = event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey;
        const focusedElement = document.activeElement;
        if (isTabKey && focusedElement) {
          const container2 = event.currentTarget;
          const [first, last] = getTabbableEdges(container2);
          const hasTabbableElementsInside = first && last;
          if (!hasTabbableElementsInside) {
            if (focusedElement === container2) event.preventDefault();
          } else {
            if (!event.shiftKey && focusedElement === last) {
              event.preventDefault();
              if (loop) focus(first, { select: true });
            } else if (event.shiftKey && focusedElement === first) {
              event.preventDefault();
              if (loop) focus(last, { select: true });
            }
          }
        }
      },
      [loop, trapped, focusScope.paused]
    );
    return /* @__PURE__ */ jsx5(Primitive.div, { tabIndex: -1, ...scopeProps, ref: composedRefs, onKeyDown: handleKeyDown });
  }, "FocusScope")
);
var FocusScopeBranchContext = React11.createContext(null);
function FocusScopeBranchProvider({ registry, children }) {
  if (!registry) {
    return children;
  }
  return /* @__PURE__ */ jsx5(FocusScopeBranchContext.Provider, { value: registry, children });
}
__name11(FocusScopeBranchProvider, "FocusScopeBranchProvider");
function useFocusScopeBranchRegistry() {
  const [nodes, setNodes] = React11.useState([]);
  const registry = React11.useMemo(
    () => ({
      add: /* @__PURE__ */ __name11((node) => setNodes((prev) => prev.includes(node) ? prev : [...prev, node]), "add"),
      remove: /* @__PURE__ */ __name11((node) => setNodes((prev) => prev.filter((current) => current !== node)), "remove")
    }),
    []
  );
  return { nodes, registry };
}
__name11(useFocusScopeBranchRegistry, "useFocusScopeBranchRegistry");
function useFocusScopeBranch(node) {
  const registry = React11.useContext(FocusScopeBranchContext);
  React11.useEffect(() => {
    if (!node || !registry) return;
    registry.add(node);
    return () => registry.remove(node);
  }, [node, registry]);
}
__name11(useFocusScopeBranch, "useFocusScopeBranch");
function focusFirst(candidates, { select = false } = {}) {
  const previouslyFocusedElement = document.activeElement;
  for (const candidate of candidates) {
    focus(candidate, { select });
    if (document.activeElement !== previouslyFocusedElement) return;
  }
}
__name11(focusFirst, "focusFirst");
function getTabbableEdges(container) {
  const candidates = getTabbableCandidates(container);
  const first = findVisible(candidates, container);
  const last = findVisible(candidates.reverse(), container);
  return [first, last];
}
__name11(getTabbableEdges, "getTabbableEdges");
function getTabbableCandidates(container) {
  const nodes = [];
  const document2 = container.ownerDocument;
  const walker = document2.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ __name11((node) => {
      const isHiddenInput = node.tagName === "INPUT" && node.type === "hidden";
      if (node.disabled || node.hidden || isHiddenInput) {
        return NodeFilter.FILTER_SKIP;
      }
      return node.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }
  return nodes;
}
__name11(getTabbableCandidates, "getTabbableCandidates");
function findVisible(elements, container) {
  const canUseCheckVisibility = typeof container.checkVisibility === "function" && container.checkVisibility({ checkVisibilityCSS: true });
  for (const element of elements) {
    const hidden = canUseCheckVisibility ? !element.checkVisibility({ checkVisibilityCSS: true }) : isHidden(element, { upTo: container });
    if (!hidden) {
      return element;
    }
  }
}
__name11(findVisible, "findVisible");
function isHidden(node, { upTo }) {
  if (getComputedStyle(node).visibility === "hidden") return true;
  while (node) {
    if (upTo !== void 0 && node === upTo) return false;
    if (getComputedStyle(node).display === "none") return true;
    node = node.parentElement;
  }
  return false;
}
__name11(isHidden, "isHidden");
function isSelectableInput(element) {
  return element.tagName === "INPUT" && typeof element.select === "function";
}
__name11(isSelectableInput, "isSelectableInput");
function focus(element, { select = false } = {}) {
  if (element && element.focus) {
    const ownerDocument = element.ownerDocument ?? document;
    const previouslyFocusedElement = ownerDocument.activeElement;
    element.focus({ preventScroll: true });
    if (element !== previouslyFocusedElement && isSelectableInput(element) && select)
      element.select();
  }
}
__name11(focus, "focus");
var focusScopesStack = createFocusScopesStack();
function createFocusScopesStack() {
  let stack = [];
  return {
    add(focusScope) {
      const activeFocusScope = stack[0];
      if (focusScope !== activeFocusScope) {
        activeFocusScope?.pause();
      }
      stack = arrayRemove(stack, focusScope);
      stack.unshift(focusScope);
    },
    remove(focusScope) {
      stack = arrayRemove(stack, focusScope);
      stack[0]?.resume();
    }
  };
}
__name11(createFocusScopesStack, "createFocusScopesStack");
function arrayRemove(array, item) {
  const updatedArray = [...array];
  const index = updatedArray.indexOf(item);
  if (index !== -1) {
    updatedArray.splice(index, 1);
  }
  return updatedArray;
}
__name11(arrayRemove, "arrayRemove");
function removeLinks(items) {
  return items.filter((item) => item.tagName !== "A");
}
__name11(removeLinks, "removeLinks");

// ../../node_modules/.pnpm/@radix-ui+react-portal@1.2.0_@types+react-dom@19.3.0_@types+react@19.3.0__@types+react@_058d94c3625e9af8e54f0154a66c0818/node_modules/@radix-ui/react-portal/dist/index.mjs
import * as React12 from "react";
import * as ReactDOM2 from "react-dom";
import { jsx as jsx6 } from "react/jsx-runtime";
var __defProp12 = Object.defineProperty;
var __name12 = (target, value) => __defProp12(target, "name", { value, configurable: true });
var Portal = /* @__PURE__ */ React12.forwardRef(
  /* @__PURE__ */ __name12(function Portal2(props, forwardedRef) {
    const { container: containerProp, ...portalProps } = props;
    const [mounted, setMounted] = React12.useState(false);
    useLayoutEffect2(() => setMounted(true), []);
    const container = containerProp || mounted && globalThis?.document?.body;
    return container ? ReactDOM2.createPortal(/* @__PURE__ */ jsx6(Primitive.div, { ...portalProps, ref: forwardedRef }), container) : null;
  }, "Portal")
);

// ../../node_modules/.pnpm/@radix-ui+react-presence@1.1.11_@types+react-dom@19.3.0_@types+react@19.3.0__@types+rea_f62c16392ef5c0f7dddc17b4112d7eab/node_modules/@radix-ui/react-presence/dist/index.mjs
import * as React23 from "react";
import * as React13 from "react";
var __defProp13 = Object.defineProperty;
var __name13 = (target, value) => __defProp13(target, "name", { value, configurable: true });
function useStateMachine(initialState, machine) {
  return React13.useReducer((state, event) => {
    const nextState = machine[state][event];
    return nextState ?? state;
  }, initialState);
}
__name13(useStateMachine, "useStateMachine");
var Presence = /* @__PURE__ */ __name13((props) => {
  const { present, children } = props;
  const presence = usePresence(present);
  const child = typeof children === "function" ? children({ present: presence.isPresent }) : React23.Children.only(children);
  const ref = useStableComposedRefs(presence.ref, getElementRef2(child));
  const forceMount = typeof children === "function";
  return forceMount || presence.isPresent ? React23.cloneElement(child, { ref }) : null;
}, "Presence");
function usePresence(present) {
  const [node, setNode] = React23.useState();
  const stylesRef = React23.useRef(null);
  const prevPresentRef = React23.useRef(present);
  const prevAnimationNameRef = React23.useRef("none");
  const mountAnimationNameRef = React23.useRef(void 0);
  const initialState = present ? "mounted" : "unmounted";
  const [state, send] = useStateMachine(initialState, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: {
      MOUNT: "mounted"
    }
  });
  React23.useEffect(() => {
    if (state === "mounted") {
      prevAnimationNameRef.current = mountAnimationNameRef.current ?? getAnimationName(stylesRef.current);
      mountAnimationNameRef.current = void 0;
    } else {
      prevAnimationNameRef.current = "none";
    }
  }, [state]);
  useLayoutEffect2(() => {
    const styles = stylesRef.current;
    const wasPresent = prevPresentRef.current;
    const hasPresentChanged = wasPresent !== present;
    if (hasPresentChanged) {
      const prevAnimationName = prevAnimationNameRef.current;
      const currentAnimationName = getAnimationName(styles);
      if (present) {
        mountAnimationNameRef.current = currentAnimationName;
        send("MOUNT");
      } else if (currentAnimationName === "none" || styles?.display === "none") {
        send("UNMOUNT");
      } else {
        const isAnimating = prevAnimationName !== currentAnimationName;
        if (wasPresent && isAnimating) {
          send("ANIMATION_OUT");
        } else {
          send("UNMOUNT");
        }
      }
      prevPresentRef.current = present;
    }
  }, [present, send]);
  useLayoutEffect2(() => {
    if (node) {
      let timeoutId;
      const ownerWindow = node.ownerDocument.defaultView ?? window;
      const handleAnimationEnd = /* @__PURE__ */ __name13((event) => {
        const currentAnimationName = getAnimationName(stylesRef.current);
        const isCurrentAnimation = currentAnimationName.includes(CSS.escape(event.animationName));
        if (event.target === node && isCurrentAnimation) {
          send("ANIMATION_END");
          if (!prevPresentRef.current) {
            const currentFillMode = node.style.animationFillMode;
            node.style.animationFillMode = "forwards";
            timeoutId = ownerWindow.setTimeout(() => {
              if (node.style.animationFillMode === "forwards") {
                node.style.animationFillMode = currentFillMode;
              }
            });
          }
        }
      }, "handleAnimationEnd");
      const handleAnimationStart = /* @__PURE__ */ __name13((event) => {
        if (event.target === node) {
          prevAnimationNameRef.current = getAnimationName(stylesRef.current);
        }
      }, "handleAnimationStart");
      node.addEventListener("animationstart", handleAnimationStart);
      node.addEventListener("animationcancel", handleAnimationEnd);
      node.addEventListener("animationend", handleAnimationEnd);
      return () => {
        ownerWindow.clearTimeout(timeoutId);
        node.removeEventListener("animationstart", handleAnimationStart);
        node.removeEventListener("animationcancel", handleAnimationEnd);
        node.removeEventListener("animationend", handleAnimationEnd);
      };
    } else {
      send("ANIMATION_END");
    }
  }, [node, send]);
  return {
    isPresent: ["mounted", "unmountSuspended"].includes(state),
    ref: React23.useCallback((node2) => {
      if (node2) {
        const styles = getComputedStyle(node2);
        stylesRef.current = styles;
        mountAnimationNameRef.current = getAnimationName(styles);
      } else {
        stylesRef.current = null;
      }
      setNode(node2);
    }, [])
  };
}
__name13(usePresence, "usePresence");
function setRef2(ref, value) {
  if (typeof ref === "function") {
    return ref(value);
  } else if (ref !== null && ref !== void 0) {
    ref.current = value;
  }
}
__name13(setRef2, "setRef");
function useStableComposedRefs(...refs) {
  const refsRef = React23.useRef(refs);
  refsRef.current = refs;
  return React23.useCallback((node) => {
    const currentRefs = refsRef.current;
    let hasCleanup = false;
    const cleanups = currentRefs.map((ref) => {
      const cleanup = setRef2(ref, node);
      if (!hasCleanup && typeof cleanup === "function") {
        hasCleanup = true;
      }
      return cleanup;
    });
    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i++) {
          const cleanup = cleanups[i];
          if (typeof cleanup === "function") {
            cleanup();
          } else {
            setRef2(currentRefs[i], null);
          }
        }
      };
    }
  }, []);
}
__name13(useStableComposedRefs, "useStableComposedRefs");
function getAnimationName(styles) {
  return styles?.animationName || "none";
}
__name13(getAnimationName, "getAnimationName");
function getElementRef2(element) {
  let getter = Object.getOwnPropertyDescriptor(element.props, "ref")?.get;
  let mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
  if (mayWarn) {
    return element.ref;
  }
  getter = Object.getOwnPropertyDescriptor(element, "ref")?.get;
  mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
  if (mayWarn) {
    return element.props.ref;
  }
  return element.props.ref || element.ref;
}
__name13(getElementRef2, "getElementRef");

// ../../node_modules/.pnpm/@radix-ui+react-focus-guards@1.2.0_@types+react@19.3.0_react@19.3.1/node_modules/@radix-ui/react-focus-guards/dist/index.mjs
import * as React14 from "react";
var __defProp14 = Object.defineProperty;
var __name14 = (target, value) => __defProp14(target, "name", { value, configurable: true });
var count2 = 0;
var guards = null;
function FocusGuards(props) {
  useFocusGuards();
  return props.children;
}
__name14(FocusGuards, "FocusGuards");
function useFocusGuards() {
  React14.useEffect(() => {
    if (!guards) {
      guards = { start: createFocusGuard(), end: createFocusGuard() };
    }
    const { start, end } = guards;
    if (document.body.firstElementChild !== start) {
      document.body.insertAdjacentElement("afterbegin", start);
    }
    if (document.body.lastElementChild !== end) {
      document.body.insertAdjacentElement("beforeend", end);
    }
    count2++;
    return () => {
      if (count2 === 1) {
        guards?.start.remove();
        guards?.end.remove();
        guards = null;
      }
      count2 = Math.max(0, count2 - 1);
    };
  }, []);
}
__name14(useFocusGuards, "useFocusGuards");
function createFocusGuard() {
  const element = document.createElement("span");
  element.setAttribute("data-radix-focus-guard", "");
  element.tabIndex = 0;
  element.style.outline = "none";
  element.style.opacity = "0";
  element.style.position = "fixed";
  element.style.pointerEvents = "none";
  return element;
}
__name14(createFocusGuard, "createFocusGuard");

// ../../node_modules/.pnpm/tslib@2.9.1/node_modules/tslib/tslib.es6.mjs
var __assign = function() {
  __assign = Object.assign || function __assign2(t) {
    for (var s, i = 1, n = arguments.length; i < n; i++) {
      s = arguments[i];
      for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
    }
    return t;
  };
  return __assign.apply(this, arguments);
};
function __rest(s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
    t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function")
    for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
      if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
        t[p[i]] = s[p[i]];
    }
  return t;
}
function __spreadArray(to, from, pack) {
  if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
    if (ar || !(i in from)) {
      if (!ar) ar = Array.prototype.slice.call(from, 0, i);
      ar[i] = from[i];
    }
  }
  return to.concat(ar || Array.prototype.slice.call(from));
}

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/Combination.js
import * as React21 from "react";

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/UI.js
import * as React17 from "react";

// ../../node_modules/.pnpm/react-remove-scroll-bar@2.3.8_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var zeroRightClassName = "right-scroll-bar-position";
var fullWidthClassName = "width-before-scroll-bar";
var noScrollbarsClassName = "with-scroll-bars-hidden";
var removedBarSizeVariable = "--removed-body-scroll-bar-size";

// ../../node_modules/.pnpm/use-callback-ref@1.3.3_@types+react@19.3.0_react@19.3.1/node_modules/use-callback-ref/dist/es2015/assignRef.js
function assignRef(ref, value) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
  return ref;
}

// ../../node_modules/.pnpm/use-callback-ref@1.3.3_@types+react@19.3.0_react@19.3.1/node_modules/use-callback-ref/dist/es2015/useRef.js
import { useState as useState8 } from "react";
function useCallbackRef2(initialValue, callback) {
  var ref = useState8(function() {
    return {
      // value
      value: initialValue,
      // last callback
      callback,
      // "memoized" public interface
      facade: {
        get current() {
          return ref.value;
        },
        set current(value) {
          var last = ref.value;
          if (last !== value) {
            ref.value = value;
            ref.callback(value, last);
          }
        }
      }
    };
  })[0];
  ref.callback = callback;
  return ref.facade;
}

// ../../node_modules/.pnpm/use-callback-ref@1.3.3_@types+react@19.3.0_react@19.3.1/node_modules/use-callback-ref/dist/es2015/useMergeRef.js
import * as React15 from "react";
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? React15.useLayoutEffect : React15.useEffect;
var currentValues = /* @__PURE__ */ new WeakMap();
function useMergeRefs(refs, defaultValue) {
  var callbackRef = useCallbackRef2(defaultValue || null, function(newValue) {
    return refs.forEach(function(ref) {
      return assignRef(ref, newValue);
    });
  });
  useIsomorphicLayoutEffect(function() {
    var oldValue = currentValues.get(callbackRef);
    if (oldValue) {
      var prevRefs_1 = new Set(oldValue);
      var nextRefs_1 = new Set(refs);
      var current_1 = callbackRef.current;
      prevRefs_1.forEach(function(ref) {
        if (!nextRefs_1.has(ref)) {
          assignRef(ref, null);
        }
      });
      nextRefs_1.forEach(function(ref) {
        if (!prevRefs_1.has(ref)) {
          assignRef(ref, current_1);
        }
      });
    }
    currentValues.set(callbackRef, refs);
  }, [refs]);
  return callbackRef;
}

// ../../node_modules/.pnpm/use-sidecar@1.1.3_@types+react@19.3.0_react@19.3.1/node_modules/use-sidecar/dist/es2015/medium.js
function ItoI(a) {
  return a;
}
function innerCreateMedium(defaults, middleware) {
  if (middleware === void 0) {
    middleware = ItoI;
  }
  var buffer = [];
  var assigned = false;
  var medium = {
    read: function() {
      if (assigned) {
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      }
      if (buffer.length) {
        return buffer[buffer.length - 1];
      }
      return defaults;
    },
    useMedium: function(data) {
      var item = middleware(data, assigned);
      buffer.push(item);
      return function() {
        buffer = buffer.filter(function(x) {
          return x !== item;
        });
      };
    },
    assignSyncMedium: function(cb) {
      assigned = true;
      while (buffer.length) {
        var cbs = buffer;
        buffer = [];
        cbs.forEach(cb);
      }
      buffer = {
        push: function(x) {
          return cb(x);
        },
        filter: function() {
          return buffer;
        }
      };
    },
    assignMedium: function(cb) {
      assigned = true;
      var pendingQueue = [];
      if (buffer.length) {
        var cbs = buffer;
        buffer = [];
        cbs.forEach(cb);
        pendingQueue = buffer;
      }
      var executeQueue = function() {
        var cbs2 = pendingQueue;
        pendingQueue = [];
        cbs2.forEach(cb);
      };
      var cycle = function() {
        return Promise.resolve().then(executeQueue);
      };
      cycle();
      buffer = {
        push: function(x) {
          pendingQueue.push(x);
          cycle();
        },
        filter: function(filter) {
          pendingQueue = pendingQueue.filter(filter);
          return buffer;
        }
      };
    }
  };
  return medium;
}
function createSidecarMedium(options) {
  if (options === void 0) {
    options = {};
  }
  var medium = innerCreateMedium(null);
  medium.options = __assign({ async: true, ssr: false }, options);
  return medium;
}

// ../../node_modules/.pnpm/use-sidecar@1.1.3_@types+react@19.3.0_react@19.3.1/node_modules/use-sidecar/dist/es2015/exports.js
import * as React16 from "react";
var SideCar = function(_a) {
  var sideCar = _a.sideCar, rest = __rest(_a, ["sideCar"]);
  if (!sideCar) {
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  }
  var Target = sideCar.read();
  if (!Target) {
    throw new Error("Sidecar medium not found");
  }
  return React16.createElement(Target, __assign({}, rest));
};
SideCar.isSideCarExport = true;
function exportSidecar(medium, exported) {
  medium.useMedium(exported);
  return SideCar;
}

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/medium.js
var effectCar = createSidecarMedium();

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/UI.js
var nothing = function() {
  return;
};
var RemoveScroll = React17.forwardRef(function(props, parentRef) {
  var ref = React17.useRef(null);
  var _a = React17.useState({
    onScrollCapture: nothing,
    onWheelCapture: nothing,
    onTouchMoveCapture: nothing
  }), callbacks = _a[0], setCallbacks = _a[1];
  var forwardProps = props.forwardProps, children = props.children, className = props.className, removeScrollBar = props.removeScrollBar, enabled = props.enabled, shards = props.shards, sideCar = props.sideCar, noRelative = props.noRelative, noIsolation = props.noIsolation, inert = props.inert, allowPinchZoom = props.allowPinchZoom, _b = props.as, Container = _b === void 0 ? "div" : _b, gapMode = props.gapMode, rest = __rest(props, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]);
  var SideCar2 = sideCar;
  var containerRef = useMergeRefs([ref, parentRef]);
  var containerProps = __assign(__assign({}, rest), callbacks);
  return React17.createElement(
    React17.Fragment,
    null,
    enabled && React17.createElement(SideCar2, { sideCar: effectCar, removeScrollBar, shards, noRelative, noIsolation, inert, setCallbacks, allowPinchZoom: !!allowPinchZoom, lockRef: ref, gapMode }),
    forwardProps ? React17.cloneElement(React17.Children.only(children), __assign(__assign({}, containerProps), { ref: containerRef })) : React17.createElement(Container, __assign({}, containerProps, { className, ref: containerRef }), children)
  );
});
RemoveScroll.defaultProps = {
  enabled: true,
  removeScrollBar: true,
  inert: false
};
RemoveScroll.classNames = {
  fullWidth: fullWidthClassName,
  zeroRight: zeroRightClassName
};

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/SideEffect.js
import * as React20 from "react";

// ../../node_modules/.pnpm/react-remove-scroll-bar@2.3.8_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/component.js
import * as React19 from "react";

// ../../node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.0_react@19.3.1/node_modules/react-style-singleton/dist/es2015/hook.js
import * as React18 from "react";

// ../../node_modules/.pnpm/get-nonce@1.0.1/node_modules/get-nonce/dist/es2015/index.js
var currentNonce;
var getNonce = function() {
  if (currentNonce) {
    return currentNonce;
  }
  if (typeof __webpack_nonce__ !== "undefined") {
    return __webpack_nonce__;
  }
  return void 0;
};

// ../../node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.0_react@19.3.1/node_modules/react-style-singleton/dist/es2015/singleton.js
function makeStyleTag() {
  if (!document)
    return null;
  var tag = document.createElement("style");
  tag.type = "text/css";
  var nonce = getNonce();
  if (nonce) {
    tag.setAttribute("nonce", nonce);
  }
  return tag;
}
function injectStyles(tag, css) {
  if (tag.styleSheet) {
    tag.styleSheet.cssText = css;
  } else {
    tag.appendChild(document.createTextNode(css));
  }
}
function insertStyleTag(tag) {
  var head = document.head || document.getElementsByTagName("head")[0];
  head.appendChild(tag);
}
var stylesheetSingleton = function() {
  var counter = 0;
  var stylesheet = null;
  return {
    add: function(style) {
      if (counter == 0) {
        if (stylesheet = makeStyleTag()) {
          injectStyles(stylesheet, style);
          insertStyleTag(stylesheet);
        }
      }
      counter++;
    },
    remove: function() {
      counter--;
      if (!counter && stylesheet) {
        stylesheet.parentNode && stylesheet.parentNode.removeChild(stylesheet);
        stylesheet = null;
      }
    }
  };
};

// ../../node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.0_react@19.3.1/node_modules/react-style-singleton/dist/es2015/hook.js
var styleHookSingleton = function() {
  var sheet = stylesheetSingleton();
  return function(styles, isDynamic) {
    React18.useEffect(function() {
      sheet.add(styles);
      return function() {
        sheet.remove();
      };
    }, [styles && isDynamic]);
  };
};

// ../../node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.0_react@19.3.1/node_modules/react-style-singleton/dist/es2015/component.js
var styleSingleton = function() {
  var useStyle = styleHookSingleton();
  var Sheet = function(_a) {
    var styles = _a.styles, dynamic = _a.dynamic;
    useStyle(styles, dynamic);
    return null;
  };
  return Sheet;
};

// ../../node_modules/.pnpm/react-remove-scroll-bar@2.3.8_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/utils.js
var zeroGap = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
};
var parse = function(x) {
  return parseInt(x || "", 10) || 0;
};
var getOffset = function(gapMode) {
  var cs = window.getComputedStyle(document.body);
  var left = cs[gapMode === "padding" ? "paddingLeft" : "marginLeft"];
  var top = cs[gapMode === "padding" ? "paddingTop" : "marginTop"];
  var right = cs[gapMode === "padding" ? "paddingRight" : "marginRight"];
  return [parse(left), parse(top), parse(right)];
};
var getGapWidth = function(gapMode) {
  if (gapMode === void 0) {
    gapMode = "margin";
  }
  if (typeof window === "undefined") {
    return zeroGap;
  }
  var offsets = getOffset(gapMode);
  var documentWidth = document.documentElement.clientWidth;
  var windowWidth = window.innerWidth;
  return {
    left: offsets[0],
    top: offsets[1],
    right: offsets[2],
    gap: Math.max(0, windowWidth - documentWidth + offsets[2] - offsets[0])
  };
};

// ../../node_modules/.pnpm/react-remove-scroll-bar@2.3.8_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/component.js
var Style = styleSingleton();
var lockAttribute = "data-scroll-locked";
var getStyles = function(_a, allowRelative, gapMode, important) {
  var left = _a.left, top = _a.top, right = _a.right, gap = _a.gap;
  if (gapMode === void 0) {
    gapMode = "margin";
  }
  return "\n  .".concat(noScrollbarsClassName, " {\n   overflow: hidden ").concat(important, ";\n   padding-right: ").concat(gap, "px ").concat(important, ";\n  }\n  body[").concat(lockAttribute, "] {\n    overflow: hidden ").concat(important, ";\n    overscroll-behavior: contain;\n    ").concat([
    allowRelative && "position: relative ".concat(important, ";"),
    gapMode === "margin" && "\n    padding-left: ".concat(left, "px;\n    padding-top: ").concat(top, "px;\n    padding-right: ").concat(right, "px;\n    margin-left:0;\n    margin-top:0;\n    margin-right: ").concat(gap, "px ").concat(important, ";\n    "),
    gapMode === "padding" && "padding-right: ".concat(gap, "px ").concat(important, ";")
  ].filter(Boolean).join(""), "\n  }\n  \n  .").concat(zeroRightClassName, " {\n    right: ").concat(gap, "px ").concat(important, ";\n  }\n  \n  .").concat(fullWidthClassName, " {\n    margin-right: ").concat(gap, "px ").concat(important, ";\n  }\n  \n  .").concat(zeroRightClassName, " .").concat(zeroRightClassName, " {\n    right: 0 ").concat(important, ";\n  }\n  \n  .").concat(fullWidthClassName, " .").concat(fullWidthClassName, " {\n    margin-right: 0 ").concat(important, ";\n  }\n  \n  body[").concat(lockAttribute, "] {\n    ").concat(removedBarSizeVariable, ": ").concat(gap, "px;\n  }\n");
};
var getCurrentUseCounter = function() {
  var counter = parseInt(document.body.getAttribute(lockAttribute) || "0", 10);
  return isFinite(counter) ? counter : 0;
};
var useLockAttribute = function() {
  React19.useEffect(function() {
    document.body.setAttribute(lockAttribute, (getCurrentUseCounter() + 1).toString());
    return function() {
      var newCounter = getCurrentUseCounter() - 1;
      if (newCounter <= 0) {
        document.body.removeAttribute(lockAttribute);
      } else {
        document.body.setAttribute(lockAttribute, newCounter.toString());
      }
    };
  }, []);
};
var RemoveScrollBar = function(_a) {
  var noRelative = _a.noRelative, noImportant = _a.noImportant, _b = _a.gapMode, gapMode = _b === void 0 ? "margin" : _b;
  useLockAttribute();
  var gap = React19.useMemo(function() {
    return getGapWidth(gapMode);
  }, [gapMode]);
  return React19.createElement(Style, { styles: getStyles(gap, !noRelative, gapMode, !noImportant ? "!important" : "") });
};

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/aggresiveCapture.js
var passiveSupported = false;
if (typeof window !== "undefined") {
  try {
    options = Object.defineProperty({}, "passive", {
      get: function() {
        passiveSupported = true;
        return true;
      }
    });
    window.addEventListener("test", options, options);
    window.removeEventListener("test", options, options);
  } catch (err) {
    passiveSupported = false;
  }
}
var options;
var nonPassive = passiveSupported ? { passive: false } : false;

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/handleScroll.js
var alwaysContainsScroll = function(node) {
  return node.tagName === "TEXTAREA";
};
var elementCanBeScrolled = function(node, overflow) {
  if (!(node instanceof Element)) {
    return false;
  }
  var styles = window.getComputedStyle(node);
  return (
    // not-not-scrollable
    styles[overflow] !== "hidden" && // contains scroll inside self
    !(styles.overflowY === styles.overflowX && !alwaysContainsScroll(node) && styles[overflow] === "visible")
  );
};
var elementCouldBeVScrolled = function(node) {
  return elementCanBeScrolled(node, "overflowY");
};
var elementCouldBeHScrolled = function(node) {
  return elementCanBeScrolled(node, "overflowX");
};
var locationCouldBeScrolled = function(axis, node) {
  var ownerDocument = node.ownerDocument;
  var current = node;
  do {
    if (typeof ShadowRoot !== "undefined" && current instanceof ShadowRoot) {
      current = current.host;
    }
    var isScrollable = elementCouldBeScrolled(axis, current);
    if (isScrollable) {
      var _a = getScrollVariables(axis, current), scrollHeight = _a[1], clientHeight = _a[2];
      if (scrollHeight > clientHeight) {
        return true;
      }
    }
    current = current.parentNode;
  } while (current && current !== ownerDocument.body);
  return false;
};
var getVScrollVariables = function(_a) {
  var scrollTop = _a.scrollTop, scrollHeight = _a.scrollHeight, clientHeight = _a.clientHeight;
  return [
    scrollTop,
    scrollHeight,
    clientHeight
  ];
};
var getHScrollVariables = function(_a) {
  var scrollLeft = _a.scrollLeft, scrollWidth = _a.scrollWidth, clientWidth = _a.clientWidth;
  return [
    scrollLeft,
    scrollWidth,
    clientWidth
  ];
};
var elementCouldBeScrolled = function(axis, node) {
  return axis === "v" ? elementCouldBeVScrolled(node) : elementCouldBeHScrolled(node);
};
var getScrollVariables = function(axis, node) {
  return axis === "v" ? getVScrollVariables(node) : getHScrollVariables(node);
};
var getDirectionFactor = function(axis, direction) {
  return axis === "h" && direction === "rtl" ? -1 : 1;
};
var handleScroll = function(axis, endTarget, event, sourceDelta, noOverscroll) {
  var directionFactor = getDirectionFactor(axis, window.getComputedStyle(endTarget).direction);
  var delta = directionFactor * sourceDelta;
  var target = event.target;
  var targetInLock = endTarget.contains(target);
  var shouldCancelScroll = false;
  var isDeltaPositive = delta > 0;
  var availableScroll = 0;
  var availableScrollTop = 0;
  do {
    if (!target) {
      break;
    }
    var _a = getScrollVariables(axis, target), position = _a[0], scroll_1 = _a[1], capacity = _a[2];
    var elementScroll = scroll_1 - capacity - directionFactor * position;
    if (position || elementScroll) {
      if (elementCouldBeScrolled(axis, target)) {
        availableScroll += elementScroll;
        availableScrollTop += position;
      }
    }
    var parent_1 = target.parentNode;
    target = parent_1 && parent_1.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? parent_1.host : parent_1;
  } while (
    // portaled content
    !targetInLock && target !== document.body || // self content
    targetInLock && (endTarget.contains(target) || endTarget === target)
  );
  if (isDeltaPositive && (noOverscroll && Math.abs(availableScroll) < 1 || !noOverscroll && delta > availableScroll)) {
    shouldCancelScroll = true;
  } else if (!isDeltaPositive && (noOverscroll && Math.abs(availableScrollTop) < 1 || !noOverscroll && -delta > availableScrollTop)) {
    shouldCancelScroll = true;
  }
  return shouldCancelScroll;
};

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/SideEffect.js
var getTouchXY = function(event) {
  return "changedTouches" in event ? [event.changedTouches[0].clientX, event.changedTouches[0].clientY] : [0, 0];
};
var getDeltaXY = function(event) {
  return [event.deltaX, event.deltaY];
};
var extractRef = function(ref) {
  return ref && "current" in ref ? ref.current : ref;
};
var deltaCompare = function(x, y) {
  return x[0] === y[0] && x[1] === y[1];
};
var generateStyle = function(id) {
  return "\n  .block-interactivity-".concat(id, " {pointer-events: none;}\n  .allow-interactivity-").concat(id, " {pointer-events: all;}\n");
};
var idCounter = 0;
var lockStack = [];
function RemoveScrollSideCar(props) {
  var shouldPreventQueue = React20.useRef([]);
  var touchStartRef = React20.useRef([0, 0]);
  var activeAxis = React20.useRef();
  var id = React20.useState(idCounter++)[0];
  var Style2 = React20.useState(styleSingleton)[0];
  var lastProps = React20.useRef(props);
  React20.useEffect(function() {
    lastProps.current = props;
  }, [props]);
  React20.useEffect(function() {
    if (props.inert) {
      document.body.classList.add("block-interactivity-".concat(id));
      var allow_1 = __spreadArray([props.lockRef.current], (props.shards || []).map(extractRef), true).filter(Boolean);
      allow_1.forEach(function(el) {
        return el.classList.add("allow-interactivity-".concat(id));
      });
      return function() {
        document.body.classList.remove("block-interactivity-".concat(id));
        allow_1.forEach(function(el) {
          return el.classList.remove("allow-interactivity-".concat(id));
        });
      };
    }
    return;
  }, [props.inert, props.lockRef.current, props.shards]);
  var shouldCancelEvent = React20.useCallback(function(event, parent) {
    if ("touches" in event && event.touches.length === 2 || event.type === "wheel" && event.ctrlKey) {
      return !lastProps.current.allowPinchZoom;
    }
    var touch = getTouchXY(event);
    var touchStart = touchStartRef.current;
    var deltaX = "deltaX" in event ? event.deltaX : touchStart[0] - touch[0];
    var deltaY = "deltaY" in event ? event.deltaY : touchStart[1] - touch[1];
    var currentAxis;
    var target = event.target;
    var moveDirection = Math.abs(deltaX) > Math.abs(deltaY) ? "h" : "v";
    if ("touches" in event && moveDirection === "h" && target.type === "range") {
      return false;
    }
    var selection = window.getSelection();
    var anchorNode = selection && selection.anchorNode;
    var isTouchingSelection = anchorNode ? anchorNode === target || anchorNode.contains(target) : false;
    if (isTouchingSelection) {
      return false;
    }
    var canBeScrolledInMainDirection = locationCouldBeScrolled(moveDirection, target);
    if (!canBeScrolledInMainDirection) {
      return true;
    }
    if (canBeScrolledInMainDirection) {
      currentAxis = moveDirection;
    } else {
      currentAxis = moveDirection === "v" ? "h" : "v";
      canBeScrolledInMainDirection = locationCouldBeScrolled(moveDirection, target);
    }
    if (!canBeScrolledInMainDirection) {
      return false;
    }
    if (!activeAxis.current && "changedTouches" in event && (deltaX || deltaY)) {
      activeAxis.current = currentAxis;
    }
    if (!currentAxis) {
      return true;
    }
    var cancelingAxis = activeAxis.current || currentAxis;
    return handleScroll(cancelingAxis, parent, event, cancelingAxis === "h" ? deltaX : deltaY, true);
  }, []);
  var shouldPrevent = React20.useCallback(function(_event) {
    var event = _event;
    if (!lockStack.length || lockStack[lockStack.length - 1] !== Style2) {
      return;
    }
    var delta = "deltaY" in event ? getDeltaXY(event) : getTouchXY(event);
    var sourceEvent = shouldPreventQueue.current.filter(function(e) {
      return e.name === event.type && (e.target === event.target || event.target === e.shadowParent) && deltaCompare(e.delta, delta);
    })[0];
    if (sourceEvent && sourceEvent.should) {
      if (event.cancelable) {
        event.preventDefault();
      }
      return;
    }
    if (!sourceEvent) {
      var shardNodes = (lastProps.current.shards || []).map(extractRef).filter(Boolean).filter(function(node) {
        return node.contains(event.target);
      });
      var shouldStop = shardNodes.length > 0 ? shouldCancelEvent(event, shardNodes[0]) : !lastProps.current.noIsolation;
      if (shouldStop) {
        if (event.cancelable) {
          event.preventDefault();
        }
      }
    }
  }, []);
  var shouldCancel = React20.useCallback(function(name, delta, target, should) {
    var event = { name, delta, target, should, shadowParent: getOutermostShadowParent(target) };
    shouldPreventQueue.current.push(event);
    setTimeout(function() {
      shouldPreventQueue.current = shouldPreventQueue.current.filter(function(e) {
        return e !== event;
      });
    }, 1);
  }, []);
  var scrollTouchStart = React20.useCallback(function(event) {
    touchStartRef.current = getTouchXY(event);
    activeAxis.current = void 0;
  }, []);
  var scrollWheel = React20.useCallback(function(event) {
    shouldCancel(event.type, getDeltaXY(event), event.target, shouldCancelEvent(event, props.lockRef.current));
  }, []);
  var scrollTouchMove = React20.useCallback(function(event) {
    shouldCancel(event.type, getTouchXY(event), event.target, shouldCancelEvent(event, props.lockRef.current));
  }, []);
  React20.useEffect(function() {
    lockStack.push(Style2);
    props.setCallbacks({
      onScrollCapture: scrollWheel,
      onWheelCapture: scrollWheel,
      onTouchMoveCapture: scrollTouchMove
    });
    document.addEventListener("wheel", shouldPrevent, nonPassive);
    document.addEventListener("touchmove", shouldPrevent, nonPassive);
    document.addEventListener("touchstart", scrollTouchStart, nonPassive);
    return function() {
      lockStack = lockStack.filter(function(inst) {
        return inst !== Style2;
      });
      document.removeEventListener("wheel", shouldPrevent, nonPassive);
      document.removeEventListener("touchmove", shouldPrevent, nonPassive);
      document.removeEventListener("touchstart", scrollTouchStart, nonPassive);
    };
  }, []);
  var removeScrollBar = props.removeScrollBar, inert = props.inert;
  return React20.createElement(
    React20.Fragment,
    null,
    inert ? React20.createElement(Style2, { styles: generateStyle(id) }) : null,
    removeScrollBar ? React20.createElement(RemoveScrollBar, { noRelative: props.noRelative, gapMode: props.gapMode }) : null
  );
}
function getOutermostShadowParent(node) {
  var shadowParent = null;
  while (node !== null) {
    if (node instanceof ShadowRoot) {
      shadowParent = node.host;
      node = node.host;
    }
    node = node.parentNode;
  }
  return shadowParent;
}

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/sidecar.js
var sidecar_default = exportSidecar(effectCar, RemoveScrollSideCar);

// ../../node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.0_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/Combination.js
var ReactRemoveScroll = React21.forwardRef(function(props, ref) {
  return React21.createElement(RemoveScroll, __assign({}, props, { ref, sideCar: sidecar_default }));
});
ReactRemoveScroll.classNames = RemoveScroll.classNames;
var Combination_default = ReactRemoveScroll;

// ../../node_modules/.pnpm/aria-hidden@1.2.6/node_modules/aria-hidden/dist/es2015/index.js
var getDefaultParent = function(originalTarget) {
  if (typeof document === "undefined") {
    return null;
  }
  var sampleTarget = Array.isArray(originalTarget) ? originalTarget[0] : originalTarget;
  return sampleTarget.ownerDocument.body;
};
var counterMap = /* @__PURE__ */ new WeakMap();
var uncontrolledNodes = /* @__PURE__ */ new WeakMap();
var markerMap = {};
var lockCount = 0;
var unwrapHost = function(node) {
  return node && (node.host || unwrapHost(node.parentNode));
};
var correctTargets = function(parent, targets) {
  return targets.map(function(target) {
    if (parent.contains(target)) {
      return target;
    }
    var correctedTarget = unwrapHost(target);
    if (correctedTarget && parent.contains(correctedTarget)) {
      return correctedTarget;
    }
    console.error("aria-hidden", target, "in not contained inside", parent, ". Doing nothing");
    return null;
  }).filter(function(x) {
    return Boolean(x);
  });
};
var applyAttributeToOthers = function(originalTarget, parentNode, markerName, controlAttribute) {
  var targets = correctTargets(parentNode, Array.isArray(originalTarget) ? originalTarget : [originalTarget]);
  if (!markerMap[markerName]) {
    markerMap[markerName] = /* @__PURE__ */ new WeakMap();
  }
  var markerCounter = markerMap[markerName];
  var hiddenNodes = [];
  var elementsToKeep = /* @__PURE__ */ new Set();
  var elementsToStop = new Set(targets);
  var keep = function(el) {
    if (!el || elementsToKeep.has(el)) {
      return;
    }
    elementsToKeep.add(el);
    keep(el.parentNode);
  };
  targets.forEach(keep);
  var deep = function(parent) {
    if (!parent || elementsToStop.has(parent)) {
      return;
    }
    Array.prototype.forEach.call(parent.children, function(node) {
      if (elementsToKeep.has(node)) {
        deep(node);
      } else {
        try {
          var attr = node.getAttribute(controlAttribute);
          var alreadyHidden = attr !== null && attr !== "false";
          var counterValue = (counterMap.get(node) || 0) + 1;
          var markerValue = (markerCounter.get(node) || 0) + 1;
          counterMap.set(node, counterValue);
          markerCounter.set(node, markerValue);
          hiddenNodes.push(node);
          if (counterValue === 1 && alreadyHidden) {
            uncontrolledNodes.set(node, true);
          }
          if (markerValue === 1) {
            node.setAttribute(markerName, "true");
          }
          if (!alreadyHidden) {
            node.setAttribute(controlAttribute, "true");
          }
        } catch (e) {
          console.error("aria-hidden: cannot operate on ", node, e);
        }
      }
    });
  };
  deep(parentNode);
  elementsToKeep.clear();
  lockCount++;
  return function() {
    hiddenNodes.forEach(function(node) {
      var counterValue = counterMap.get(node) - 1;
      var markerValue = markerCounter.get(node) - 1;
      counterMap.set(node, counterValue);
      markerCounter.set(node, markerValue);
      if (!counterValue) {
        if (!uncontrolledNodes.has(node)) {
          node.removeAttribute(controlAttribute);
        }
        uncontrolledNodes.delete(node);
      }
      if (!markerValue) {
        node.removeAttribute(markerName);
      }
    });
    lockCount--;
    if (!lockCount) {
      counterMap = /* @__PURE__ */ new WeakMap();
      counterMap = /* @__PURE__ */ new WeakMap();
      uncontrolledNodes = /* @__PURE__ */ new WeakMap();
      markerMap = {};
    }
  };
};
var hideOthers = function(originalTarget, parentNode, markerName) {
  if (markerName === void 0) {
    markerName = "data-aria-hidden";
  }
  var targets = Array.from(Array.isArray(originalTarget) ? originalTarget : [originalTarget]);
  var activeParentNode = parentNode || getDefaultParent(originalTarget);
  if (!activeParentNode) {
    return function() {
      return null;
    };
  }
  targets.push.apply(targets, Array.from(activeParentNode.querySelectorAll("[aria-live], script")));
  return applyAttributeToOthers(targets, activeParentNode, markerName, "aria-hidden");
};

// ../../node_modules/.pnpm/@radix-ui+react-dialog@1.3.1_@types+react-dom@19.3.0_@types+react@19.3.0__@types+react@_4dc34b117641e6b0d7103bbf4056ed99/node_modules/@radix-ui/react-dialog/dist/index.mjs
import { jsx as jsx7 } from "react/jsx-runtime";
var __defProp15 = Object.defineProperty;
var __name15 = (target, value) => __defProp15(target, "name", { value, configurable: true });
var DIALOG_NAME = "Dialog";
var [createDialogContext, createDialogScope] = createContextScope(DIALOG_NAME);
var [DialogProvider, useDialogContext] = createDialogContext(DIALOG_NAME);
var Dialog = /* @__PURE__ */ __name15((props) => {
  const {
    __scopeDialog,
    children,
    open: openProp,
    defaultOpen,
    onOpenChange,
    modal = true
  } = props;
  const triggerRef = React24.useRef(null);
  const contentRef = React24.useRef(null);
  const { nodes: branchNodes, registry: branchRegistry } = useFocusScopeBranchRegistry();
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
    caller: DIALOG_NAME
  });
  const [titleCount, setTitleCount] = React24.useState(0);
  const [descriptionCount, setDescriptionCount] = React24.useState(0);
  return /* @__PURE__ */ jsx7(
    DialogProvider,
    {
      scope: __scopeDialog,
      triggerRef,
      contentRef,
      contentId: useId2(),
      titleId: useId2(),
      descriptionId: useId2(),
      titlePresent: titleCount > 0,
      descriptionPresent: descriptionCount > 0,
      setTitleCount,
      setDescriptionCount,
      open,
      onOpenChange: setOpen,
      onOpenToggle: React24.useCallback(() => setOpen((prevOpen) => !prevOpen), [setOpen]),
      modal,
      branchNodes,
      branchRegistry,
      children
    }
  );
}, "Dialog");
var PORTAL_NAME = "DialogPortal";
var [PortalProvider, usePortalContext] = createDialogContext(PORTAL_NAME, {
  forceMount: void 0
});
var DialogPortal = /* @__PURE__ */ __name15((props) => {
  const { __scopeDialog, forceMount, children, container } = props;
  const context = useDialogContext(PORTAL_NAME, __scopeDialog);
  return /* @__PURE__ */ jsx7(PortalProvider, { scope: __scopeDialog, forceMount, children: React24.Children.map(children, (child) => /* @__PURE__ */ jsx7(Presence, { present: forceMount || context.open, children: /* @__PURE__ */ jsx7(Portal, { asChild: true, container, children: child }) })) });
}, "DialogPortal");
var OVERLAY_NAME = "DialogOverlay";
var DialogOverlay = /* @__PURE__ */ React24.forwardRef(
  /* @__PURE__ */ __name15(function DialogOverlay2(props, forwardedRef) {
    const portalContext = usePortalContext(OVERLAY_NAME, props.__scopeDialog);
    const { forceMount = portalContext.forceMount, ...overlayProps } = props;
    const context = useDialogContext(OVERLAY_NAME, props.__scopeDialog);
    return context.modal ? /* @__PURE__ */ jsx7(Presence, { present: forceMount || context.open, children: /* @__PURE__ */ jsx7(DialogOverlayImpl, { ...overlayProps, ref: forwardedRef }) }) : null;
  }, "DialogOverlay")
);
var Slot = createSlot("DialogOverlay.RemoveScroll");
var DialogOverlayImpl = /* @__PURE__ */ React24.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ __name15(function DialogOverlayImpl2(props, forwardedRef) {
    const { __scopeDialog, ...overlayProps } = props;
    const context = useDialogContext(OVERLAY_NAME, __scopeDialog);
    const registerDismissableSurface = useDismissableLayerSurface();
    const composedRefs = useComposedRefs(forwardedRef, registerDismissableSurface);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ jsx7(
        Combination_default,
        {
          as: Slot,
          allowPinchZoom: true,
          shards: React24.useMemo(
            () => [context.contentRef, ...context.branchNodes.map((node) => ({ current: node }))],
            [context.contentRef, context.branchNodes]
          ),
          children: /* @__PURE__ */ jsx7(
            Primitive.div,
            {
              "data-state": getState(context.open),
              ...overlayProps,
              ref: composedRefs,
              style: { pointerEvents: "auto", ...overlayProps.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
);
var CONTENT_NAME = "DialogContent";
var DialogContent = /* @__PURE__ */ React24.forwardRef(
  /* @__PURE__ */ __name15(function DialogContent2(props, forwardedRef) {
    const portalContext = usePortalContext(CONTENT_NAME, props.__scopeDialog);
    const { forceMount = portalContext.forceMount, ...contentProps } = props;
    const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
    return /* @__PURE__ */ jsx7(Presence, { present: forceMount || context.open, children: context.modal ? /* @__PURE__ */ jsx7(DialogContentModal, { ...contentProps, ref: forwardedRef }) : /* @__PURE__ */ jsx7(DialogContentNonModal, { ...contentProps, ref: forwardedRef }) });
  }, "DialogContent")
);
var DialogContentModal = /* @__PURE__ */ React24.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ __name15(function DialogContentModal2(props, forwardedRef) {
    const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
    const contentRef = React24.useRef(null);
    const composedRefs = useComposedRefs(forwardedRef, context.contentRef, contentRef);
    React24.useEffect(() => {
      const content = contentRef.current;
      if (content) return hideOthers(content);
    }, []);
    return /* @__PURE__ */ jsx7(
      DialogContentImpl,
      {
        ...props,
        ref: composedRefs,
        trapFocus: context.open,
        disableOutsidePointerEvents: context.open,
        onCloseAutoFocus: composeEventHandlers(props.onCloseAutoFocus, (event) => {
          event.preventDefault();
          context.triggerRef.current?.focus();
        }),
        onPointerDownOutside: composeEventHandlers(props.onPointerDownOutside, (event) => {
          const originalEvent = event.detail.originalEvent;
          const ctrlLeftClick = originalEvent.button === 0 && originalEvent.ctrlKey === true;
          const isRightClick = originalEvent.button === 2 || ctrlLeftClick;
          if (isRightClick) event.preventDefault();
        }),
        onFocusOutside: composeEventHandlers(
          props.onFocusOutside,
          (event) => event.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
);
var DialogContentNonModal = /* @__PURE__ */ React24.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ __name15(function DialogContentNonModal2(props, forwardedRef) {
    const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
    const hasInteractedOutsideRef = React24.useRef(false);
    const hasPointerDownOutsideRef = React24.useRef(false);
    return /* @__PURE__ */ jsx7(
      DialogContentImpl,
      {
        ...props,
        ref: forwardedRef,
        trapFocus: false,
        disableOutsidePointerEvents: false,
        onCloseAutoFocus: (event) => {
          props.onCloseAutoFocus?.(event);
          if (!event.defaultPrevented) {
            if (!hasInteractedOutsideRef.current) context.triggerRef.current?.focus();
            event.preventDefault();
          }
          hasInteractedOutsideRef.current = false;
          hasPointerDownOutsideRef.current = false;
        },
        onInteractOutside: (event) => {
          props.onInteractOutside?.(event);
          if (!event.defaultPrevented) {
            hasInteractedOutsideRef.current = true;
            if (event.detail.originalEvent.type === "pointerdown") {
              hasPointerDownOutsideRef.current = true;
            }
          }
          const target = event.target;
          const targetIsTrigger = context.triggerRef.current?.contains(target);
          if (targetIsTrigger) event.preventDefault();
          if (event.detail.originalEvent.type === "focusin" && hasPointerDownOutsideRef.current) {
            event.preventDefault();
          }
        }
      }
    );
  }, "DialogContentNonModal")
);
var DialogContentImpl = /* @__PURE__ */ React24.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ __name15(function DialogContentImpl2(props, forwardedRef) {
    const {
      __scopeDialog,
      trapFocus,
      onOpenAutoFocus,
      onCloseAutoFocus,
      "aria-describedby": ariaDescribedby,
      children,
      ...contentProps
    } = props;
    const context = useDialogContext(CONTENT_NAME, __scopeDialog);
    useFocusGuards();
    return /* @__PURE__ */ jsx7(FocusScopeBranchProvider, { registry: context.branchRegistry, children: /* @__PURE__ */ jsx7(
      FocusScope,
      {
        asChild: true,
        loop: true,
        trapped: trapFocus,
        branches: context.branchNodes,
        onMountAutoFocus: onOpenAutoFocus,
        onUnmountAutoFocus: onCloseAutoFocus,
        children: /* @__PURE__ */ jsx7(
          DismissableLayer,
          {
            role: "dialog",
            id: context.contentId,
            "aria-labelledby": context.titlePresent ? context.titleId : void 0,
            "aria-describedby": context.descriptionPresent ? concatAriaDescribedby2(ariaDescribedby, context.descriptionId) : ariaDescribedby,
            "data-state": getState(context.open),
            ...contentProps,
            ref: forwardedRef,
            deferPointerDownOutside: true,
            onDismiss: () => context.onOpenChange(false),
            children
          }
        )
      }
    ) });
  }, "DialogContentImpl")
);
var DialogTitle = /* @__PURE__ */ React24.forwardRef(
  /* @__PURE__ */ __name15(function DialogTitle2(props, forwardedRef) {
    const { __scopeDialog, ...titleProps } = props;
    const context = useDialogContext("DialogTitle", __scopeDialog);
    const { setTitleCount } = context;
    useLayoutEffect2(() => {
      setTitleCount((count3) => count3 + 1);
      return () => setTitleCount((count3) => count3 - 1);
    }, [setTitleCount]);
    return /* @__PURE__ */ jsx7(Primitive.h2, { id: context.titleId, ...titleProps, ref: forwardedRef });
  }, "DialogTitle")
);
var DialogDescription = /* @__PURE__ */ React24.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ __name15(function DialogDescription2(props, forwardedRef) {
    const { __scopeDialog, ...descriptionProps } = props;
    const context = useDialogContext("DialogDescription", __scopeDialog);
    const { setDescriptionCount } = context;
    useLayoutEffect2(() => {
      setDescriptionCount((count3) => count3 + 1);
      return () => setDescriptionCount((count3) => count3 - 1);
    }, [setDescriptionCount]);
    return /* @__PURE__ */ jsx7(Primitive.p, { id: context.descriptionId, ...descriptionProps, ref: forwardedRef });
  }, "DialogDescription")
);
var CLOSE_NAME = "DialogClose";
var DialogClose = /* @__PURE__ */ React24.forwardRef(
  /* @__PURE__ */ __name15(function DialogClose2(props, forwardedRef) {
    const { __scopeDialog, ...closeProps } = props;
    const context = useDialogContext(CLOSE_NAME, __scopeDialog);
    return /* @__PURE__ */ jsx7(
      Primitive.button,
      {
        type: "button",
        ...closeProps,
        ref: forwardedRef,
        onClick: composeEventHandlers(props.onClick, () => context.onOpenChange(false))
      }
    );
  }, "DialogClose")
);
function concatAriaDescribedby2(...values) {
  const ids = /* @__PURE__ */ new Set();
  for (const value of values) {
    if (typeof value !== "string") continue;
    for (const id of String(value).trim().split(/\s+/)) {
      if (id) ids.add(id);
    }
  }
  return ids.size > 0 ? Array.from(ids).join(" ") : void 0;
}
__name15(concatAriaDescribedby2, "concatAriaDescribedby");
function getState(open) {
  return open ? "open" : "closed";
}
__name15(getState, "getState");

// ../../src/ui/overlays.tsx
import { useId as useId3, useRef as useRef11 } from "react";

// ../../src/ui/BrandSurface.tsx
import { useEffect as useEffect12, useState as useState12 } from "react";
import { jsx as jsx8 } from "react/jsx-runtime";
function BrandSurface({
  theme = "system",
  accent = "blue",
  className = "",
  lang,
  hostedBrandScope,
  children
}) {
  const [dark, setDark] = useState12(
    () => document.documentElement.classList.contains("dark")
  );
  useEffect12(() => {
    const observer = new MutationObserver(
      () => setDark(document.documentElement.classList.contains("dark"))
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"]
    });
    return () => observer.disconnect();
  }, []);
  return /* @__PURE__ */ jsx8(
    "div",
    {
      className: `ui-brand ${className}`,
      lang,
      "data-hosted-brand": hostedBrandScope,
      "data-brand-theme": theme === "system" ? dark ? "dark" : "light" : theme,
      "data-brand-accent": accent,
      children
    }
  );
}

// ../../src/ui/overlays.tsx
import { Fragment as Fragment4, jsx as jsx9, jsxs as jsxs2 } from "react/jsx-runtime";
function PortalBrand({
  brand,
  children
}) {
  return brand ? /* @__PURE__ */ jsx9(BrandSurface, { ...brand, children }) : /* @__PURE__ */ jsx9(Fragment4, { children });
}
function Modal({
  title,
  children,
  close,
  wide = false,
  fullscreen = false,
  description,
  busy = false,
  actions,
  size = "default",
  fillHeight = false,
  label,
  brand,
  returnFocusTo
}) {
  const descriptionId = useId3();
  const returnFocus = useRef11(document.activeElement);
  return /* @__PURE__ */ jsx9(
    Dialog,
    {
      open: true,
      onOpenChange: (open) => {
        if (!open && !busy) close();
      },
      children: /* @__PURE__ */ jsx9(DialogPortal, { children: /* @__PURE__ */ jsxs2(PortalBrand, { brand, children: [
        /* @__PURE__ */ jsx9(DialogOverlay, { className: "dialog-overlay" }),
        /* @__PURE__ */ jsxs2(
          DialogContent,
          {
            onCloseAutoFocus: (e) => {
              e.preventDefault();
              const explicit = returnFocusTo?.();
              const target = explicit?.isConnected ? explicit : returnFocus.current;
              if (target?.isConnected) target.focus();
            },
            className: `dialog-content ${wide || size === "wide" ? "wide" : ""} ${size === "workspace" ? "workspace" : ""} ${fillHeight ? "fill-height" : ""} ${fullscreen ? "fullscreen" : ""}`,
            ...label ? { "aria-labelledby": void 0 } : {},
            "aria-label": label,
            "aria-describedby": description ? descriptionId : void 0,
            children: [
              /* @__PURE__ */ jsxs2("header", { className: "dialog-header", children: [
                /* @__PURE__ */ jsx9(
                  DialogTitle,
                  {
                    title: typeof title === "string" ? title : void 0,
                    children: title
                  }
                ),
                /* @__PURE__ */ jsxs2("div", { className: "dialog-header-actions", children: [
                  actions,
                  /* @__PURE__ */ jsx9(DialogClose, { asChild: true, children: /* @__PURE__ */ jsx9(IconButton, { type: "button", disabled: busy, "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ jsx9(X, { size: 18 }) }) })
                ] })
              ] }),
              description && /* @__PURE__ */ jsx9(
                DialogDescription,
                {
                  id: descriptionId,
                  className: "dialog-description",
                  children: description
                }
              ),
              children
            ]
          }
        )
      ] }) })
    }
  );
}

// ../../src/ui/Switch.tsx
import { forwardRef as forwardRef12 } from "react";
import { jsx as jsx10 } from "react/jsx-runtime";
var Switch = forwardRef12(
  function Switch2({ className = "", ...props }, ref) {
    return /* @__PURE__ */ jsx10(
      Checkbox,
      {
        ...props,
        ref,
        role: "switch",
        className: `ui-switch ${className}`
      }
    );
  }
);

// ../../src/ui/SegmentedControl.tsx
import { useId as useId4, useRef as useRef12 } from "react";
import { jsx as jsx11, jsxs as jsxs3 } from "react/jsx-runtime";

// ../../src/ui/SearchSelect.tsx
import { useEffect as useEffect13, useId as useId5, useLayoutEffect as useLayoutEffect4, useRef as useRef13, useState as useState13 } from "react";
import { jsx as jsx12, jsxs as jsxs4 } from "react/jsx-runtime";

// ../../src/ui/Popover.tsx
import { useLayoutEffect as useLayoutEffect5, useRef as useRef14, useState as useState14 } from "react";
import { createPortal as createPortal2 } from "react-dom";
import { jsx as jsx13, jsxs as jsxs5 } from "react/jsx-runtime";

// ../../src/ui/ContextMenu.tsx
import { useLayoutEffect as useLayoutEffect6, useRef as useRef15, useState as useState15 } from "react";
import { createPortal as createPortal3 } from "react-dom";
import { jsx as jsx14, jsxs as jsxs6 } from "react/jsx-runtime";

// ../../src/ui/Tabs.tsx
import { useEffect as useEffect14, useId as useId6, useRef as useRef16, useState as useState16 } from "react";
import { Fragment as Fragment5, jsx as jsx15, jsxs as jsxs7 } from "react/jsx-runtime";

// ../../src/ui/IdentitySourceLabel.tsx
import { useState as useState17 } from "react";
import { jsx as jsx16, jsxs as jsxs8 } from "react/jsx-runtime";
function publicImage(value) {
  try {
    if (value.length > 2048 || /[\x00-\x20\x7f\\]/.test(value)) return "";
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password && !parsed.hash ? parsed.href : "";
  } catch {
    return "";
  }
}
function SourceMark({ source }) {
  const [failed, setFailed] = useState17(false);
  return source && !failed ? /* @__PURE__ */ jsx16(
    "img",
    {
      className: "ui-identity-source__mark",
      src: source,
      alt: "",
      "aria-hidden": "true",
      referrerPolicy: "no-referrer",
      decoding: "async",
      onError: () => setFailed(true)
    }
  ) : /* @__PURE__ */ jsx16(KeyRound, { className: "ui-identity-source__mark", "aria-hidden": "true" });
}
function IdentitySourceLabel({
  name,
  logoUrl = ""
}) {
  const source = publicImage(logoUrl);
  return /* @__PURE__ */ jsxs8("span", { className: "ui-identity-source", children: [
    /* @__PURE__ */ jsx16(SourceMark, { source }, source),
    /* @__PURE__ */ jsx16("span", { className: "ui-identity-source__name", children: name })
  ] });
}

// ../../src/ui/ContextSwitcher.tsx
import { useEffect as useEffect15, useRef as useRef17, useState as useState18 } from "react";
import { Fragment as Fragment6, jsx as jsx17, jsxs as jsxs9 } from "react/jsx-runtime";

// ../../src/ui/NavigationGroup.tsx
import { createContext as createContext5, useContext as useContext4, useEffect as useEffect16, useId as useId7, useMemo as useMemo8, useState as useState19 } from "react";
import { jsx as jsx18, jsxs as jsxs10 } from "react/jsx-runtime";
var NavigationContext = createContext5(null);

// ../../src/ui/PreviewWorkbench.tsx
import { useEffect as useEffect17, useRef as useRef18, useState as useState20 } from "react";
import { createPortal as createPortal4 } from "react-dom";
import { Fragment as Fragment7, jsx as jsx19, jsxs as jsxs11 } from "react/jsx-runtime";

// ../../src/ui/Pagination.tsx
import { jsx as jsx20, jsxs as jsxs12 } from "react/jsx-runtime";

// ../../src/ui/ImageResource.tsx
import { useEffect as useEffect18, useId as useId8, useRef as useRef19, useState as useState21 } from "react";
import { Fragment as Fragment8, jsx as jsx21, jsxs as jsxs13 } from "react/jsx-runtime";

// ../../src/ui/ColorInput.tsx
import { useId as useId9 } from "react";
import { jsx as jsx22, jsxs as jsxs14 } from "react/jsx-runtime";

// ../../src/ui/CodeEditor.tsx
import { forwardRef as forwardRef13, useId as useId10, useMemo as useMemo9, useRef as useRef20, useState as useState22 } from "react";
import { jsx as jsx23, jsxs as jsxs15 } from "react/jsx-runtime";
function highlightTemplateCode(value) {
  const parts = [];
  const tokens = /<!--[\s\S]*?-->|\{\{[a-zA-Z_][\w]*\}\}|<\/?[a-zA-Z][\w:-]*|\/?>|[\w:-]+(?=\s*=)|"[^"\n]*"|'[^'\n]*'|&(?:#x?[\da-fA-F]+|[a-zA-Z]+);/g;
  let end = 0;
  for (const match of value.matchAll(tokens)) {
    if (match.index > end) parts.push(value.slice(end, match.index));
    const token = match[0];
    const kind = token.startsWith("<!--") ? "comment" : token.startsWith("{{") ? "variable" : /^["']/.test(token) ? "string" : token.startsWith("<") || /^(?:\/?>)$/.test(token) ? "tag" : "attribute";
    if (kind === "string" && token.includes("{{")) {
      const pieces = token.split(/(\{\{[a-zA-Z_][\w]*\}\})/g);
      parts.push(/* @__PURE__ */ jsx23("span", { className: "ui-code-string", children: pieces.map((part, index) => part.startsWith("{{") ? /* @__PURE__ */ jsx23("span", { className: "ui-code-variable", children: part }, index) : part) }, match.index));
    } else parts.push(/* @__PURE__ */ jsx23("span", { className: `ui-code-${kind}`, children: token }, match.index));
    end = match.index + token.length;
  }
  if (end < value.length) parts.push(value.slice(end));
  return parts;
}
function indentTemplateCode(value, start, end, outdent) {
  if (!outdent && start === end) {
    return { value: value.slice(0, start) + "  " + value.slice(end), start: start + 2, end: start + 2 };
  }
  const first = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  const block = value.slice(first, end);
  let delta = 0, firstDelta = 0;
  const next = block.split("\n").map((line, index, lines) => {
    if (index === lines.length - 1 && !line && end > start) return line;
    const shift = outdent ? -(line.match(/^ {1,2}/)?.[0].length || 0) : 2;
    if (!index) firstDelta = shift;
    delta += shift;
    return outdent ? line.slice(-shift) : "  " + line;
  }).join("\n");
  return { value: value.slice(0, first) + next + value.slice(end), start: Math.max(first, start + firstDelta), end: end + delta };
}
var CodeEditor = forwardRef13(function CodeEditor2({
  value,
  onValueChange,
  rows = 14,
  className,
  disabled,
  readOnly,
  maxLength,
  onScroll,
  onKeyDown,
  "aria-describedby": describedBy,
  ...props
}, forwardedRef) {
  const id = useId10();
  const textarea = useRef20(null);
  const [scroll, setScroll] = useState22({ top: 0, left: 0 });
  const [tabNavigation, setTabNavigation] = useState22(false);
  const highlighted = useMemo9(() => highlightTemplateCode(value), [value]);
  const lines = value.split("\n").length;
  return /* @__PURE__ */ jsxs15("div", { className: `ui-code-editor${disabled ? " ui-code-disabled" : ""}${className ? ` ${className}` : ""}`, children: [
    /* @__PURE__ */ jsxs15("div", { className: "ui-code-surface", style: { "--code-rows": Math.max(3, Math.min(rows, 40)) }, children: [
      /* @__PURE__ */ jsx23("div", { className: "ui-code-gutter", "aria-hidden": "true", children: /* @__PURE__ */ jsx23("div", { style: { transform: `translateY(${-scroll.top}px)` }, children: Array.from({ length: lines }, (_, index) => /* @__PURE__ */ jsx23("div", { children: index + 1 }, index)) }) }),
      /* @__PURE__ */ jsxs15("div", { className: "ui-code-content", children: [
        /* @__PURE__ */ jsxs15("pre", { className: "ui-code-highlight", "aria-hidden": "true", style: { transform: `translate(${-scroll.left}px, ${-scroll.top}px)` }, children: [
          highlighted,
          "\n"
        ] }),
        /* @__PURE__ */ jsx23(
          TextArea,
          {
            ...props,
            ref: (element) => {
              textarea.current = element;
              if (typeof forwardedRef === "function") forwardedRef(element);
              else if (forwardedRef) forwardedRef.current = element;
            },
            className: "ui-code-textarea",
            value,
            rows,
            disabled,
            readOnly,
            maxLength,
            wrap: "off",
            spellCheck: false,
            autoCapitalize: "off",
            autoCorrect: "off",
            "aria-describedby": [describedBy, `${id}-hint`].filter(Boolean).join(" "),
            onChange: (event) => onValueChange(event.target.value),
            onScroll: (event) => {
              setScroll({ top: event.currentTarget.scrollTop, left: event.currentTarget.scrollLeft });
              onScroll?.(event);
            },
            onKeyDown: (event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented || event.nativeEvent.isComposing) return;
              if (event.ctrlKey && event.key.toLowerCase() === "m") {
                event.preventDefault();
                setTabNavigation((enabled) => !enabled);
                return;
              }
              if (event.key !== "Tab" || tabNavigation || disabled || readOnly || event.ctrlKey || event.metaKey || event.altKey) return;
              event.preventDefault();
              const element = event.currentTarget;
              const next = indentTemplateCode(value, element.selectionStart, element.selectionEnd, event.shiftKey);
              if (maxLength && next.value.length > maxLength) return;
              onValueChange(next.value);
              requestAnimationFrame(() => {
                textarea.current?.setSelectionRange(next.start, next.end);
              });
            }
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs15("small", { id: `${id}-hint`, className: "ui-code-hint", children: [
      tabNavigation ? "Tab \u5BFC\u822A\u5DF2\u5F00\u542F" : "Tab \u7F29\u8FDB\uFF0CShift+Tab \u51CF\u5C11\u7F29\u8FDB",
      " \xB7 Ctrl+M \u5207\u6362 Tab \u5BFC\u822A"
    ] })
  ] });
});

// ../../src/ui/InlineLink.tsx
import { jsx as jsx24 } from "react/jsx-runtime";

// ../../src/ExperienceFields.tsx
import { useRef as useRef21, useState as useState23 } from "react";

// ../../src/directory-data.tsx
import { jsx as jsx25, jsxs as jsxs16 } from "react/jsx-runtime";
function fieldLabel(field, language) {
  const locale = (language || document.documentElement.lang || navigator.language || "zh-CN").toLowerCase();
  const key = locale.startsWith("zh") ? locale.includes("tw") || locale.includes("hk") || locale.includes("hant") ? "zh-TW" : "zh-CN" : locale.startsWith("ja") ? "ja" : locale.startsWith("en") ? "en" : "";
  return field.labels?.[key] || field.label;
}
function fieldText(value, kind) {
  if (value === null || value === void 0) return "";
  if (kind === "datetime") {
    const date = new Date(String(value));
    if (!Number.isNaN(date.getTime())) {
      date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
      return date.toISOString().slice(0, 23);
    }
  }
  return String(value);
}
function fieldValue(value, kind) {
  if (value === "") return null;
  if (kind === "number") {
    const result = Number(value);
    if (!Number.isFinite(result)) throw new Error("\u8BF7\u8F93\u5165\u6709\u6548\u6570\u5B57");
    return result;
  }
  if (kind === "boolean") {
    if (!["true", "false"].includes(value))
      throw new Error("\u5E03\u5C14\u503C\u9700\u8981\u9009\u62E9\u662F\u6216\u5426");
    return value === "true";
  }
  if (kind === "datetime") {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new Error("\u8BF7\u8F93\u5165\u6709\u6548\u65F6\u95F4");
    return date.toISOString();
  }
  return value;
}
function FieldValueInput({
  field,
  value,
  onChange,
  disabled,
  label,
  showKey = true
}) {
  const type = field.data_type;
  return /* @__PURE__ */ jsx25(
    Field,
    {
      label: label || fieldLabel(field),
      required: field.required,
      hint: [
        showKey ? field.key : "",
        field.description,
        field.sensitive ? "\u4EC5\u6240\u6709\u8005\u548C\u7BA1\u7406\u5458\u53EF\u8BFB\u53D6" : ""
      ].filter(Boolean).join(" \xB7 "),
      children: type === "enum" || type === "boolean" ? /* @__PURE__ */ jsxs16(
        Select,
        {
          value,
          disabled,
          required: field.required,
          onChange: (event) => onChange(event.target.value),
          children: [
            /* @__PURE__ */ jsx25("option", { value: "", children: "\u672A\u8BBE\u7F6E" }),
            (type === "boolean" ? ["true", "false"] : field.rules.options || []).map((option) => /* @__PURE__ */ jsx25("option", { value: option, children: type === "boolean" ? option === "true" ? "\u662F" : "\u5426" : option }, option))
          ]
        }
      ) : /* @__PURE__ */ jsx25(
        Input,
        {
          type: type === "number" ? "number" : type === "date" ? "date" : type === "datetime" ? "datetime-local" : "text",
          step: type === "number" ? "any" : type === "datetime" ? "0.001" : void 0,
          min: type === "number" ? field.rules.minimum ?? void 0 : void 0,
          max: type === "number" ? field.rules.maximum ?? void 0 : void 0,
          minLength: type === "string" ? field.rules.min_length : void 0,
          maxLength: type === "string" ? field.rules.max_length : void 0,
          required: field.required,
          value,
          disabled,
          onChange: (event) => onChange(event.target.value)
        }
      )
    }
  );
}

// ../../src/AgreementText.tsx
import { jsx as jsx26, jsxs as jsxs17 } from "react/jsx-runtime";
function agreementText(agreement, locale) {
  return locale !== "default" && agreement.translations?.[locale] || agreement;
}
function secureLink(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : void 0;
  } catch {
    return void 0;
  }
}
function inline(value) {
  const parts = [];
  const format = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)\]\(([^\s()]+)\)/g;
  let end = 0;
  for (const match of value.matchAll(format)) {
    const [original, bold, italic, text, url] = match;
    const index = match.index;
    parts.push(value.slice(end, index));
    if (bold) parts.push(/* @__PURE__ */ jsx26("strong", { children: bold }, index));
    else if (italic) parts.push(/* @__PURE__ */ jsx26("em", { children: italic }, index));
    else {
      const link = secureLink(url);
      parts.push(link ? /* @__PURE__ */ jsx26("a", { href: link, target: "_blank", rel: "noreferrer", children: text }, index) : original);
    }
    end = index + original.length;
  }
  parts.push(value.slice(end));
  return parts;
}
function AgreementText({ value, linkLabel = "\u6253\u5F00\u534F\u8BAE\u539F\u6587" }) {
  const paragraphs = value.content?.trim().split(/\r?\n\s*\r?\n/).filter(Boolean) || [];
  const url = value.url && secureLink(value.url);
  return /* @__PURE__ */ jsxs17("div", { className: "agreement-text", children: [
    paragraphs.map((block, index) => {
      const lines = block.split(/\r?\n/);
      if (lines.every((line) => /^[-*] /.test(line))) {
        return /* @__PURE__ */ jsx26("ul", { children: lines.map((line, i) => /* @__PURE__ */ jsx26("li", { children: inline(line.slice(2)) }, i)) }, index);
      }
      if (lines.every((line) => /^\d+\. /.test(line))) {
        return /* @__PURE__ */ jsx26("ol", { children: lines.map((line, i) => /* @__PURE__ */ jsx26("li", { children: inline(line.replace(/^\d+\. /, "")) }, i)) }, index);
      }
      return /* @__PURE__ */ jsx26("div", { children: lines.map((line, i) => {
        const heading = line.match(/^#{1,3} (.+)$/);
        return heading ? /* @__PURE__ */ jsx26("h3", { children: inline(heading[1]) }, i) : /* @__PURE__ */ jsx26("p", { children: inline(line) }, i);
      }) }, index);
    }),
    url && /* @__PURE__ */ jsx26("a", { href: url, target: "_blank", rel: "noreferrer", children: linkLabel })
  ] });
}

// ../../src/HostedLocale.tsx
import { createContext as createContext6, useContext as useContext5 } from "react";

// ../../src/hosted-messages.ts
var hostedMessages = {
  "\u7EE7\u7EED\u4F7F\u7528 Apple \u767B\u5F55": ["\u7E7C\u7E8C\u4F7F\u7528 Apple \u767B\u5165", "Continue with Apple", "Apple \u3067\u30B5\u30A4\u30F3\u30A4\u30F3\u3092\u7D9A\u3051\u308B"],
  "\u8BF7\u8FD4\u56DE iOS \u5E94\u7528\u91CD\u65B0\u53D1\u8D77 Apple \u767B\u5F55\u3002": ["\u8ACB\u8FD4\u56DE iOS \u61C9\u7528\u7A0B\u5F0F\u91CD\u65B0\u958B\u59CB Apple \u767B\u5165\u3002", "Return to the iOS app and start Sign in with Apple again.", "iOS \u30A2\u30D7\u30EA\u306B\u623B\u308A\u3001Apple \u3067\u30B5\u30A4\u30F3\u30A4\u30F3\u3092\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u767B\u5F55\u8BED\u8A00": ["\u767B\u5165\u8A9E\u8A00", "Sign-in language", "\u30ED\u30B0\u30A4\u30F3\u8A00\u8A9E"],
  "\u754C\u9762\u4E3B\u9898": ["\u4ECB\u9762\u4E3B\u984C", "Theme", "\u30C6\u30FC\u30DE"],
  "\u8DDF\u968F\u7CFB\u7EDF": ["\u8DDF\u96A8\u7CFB\u7D71", "Use system setting", "\u30B7\u30B9\u30C6\u30E0\u8A2D\u5B9A\u306B\u5F93\u3046"],
  "\u6D45\u8272\u6A21\u5F0F": ["\u6DFA\u8272\u6A21\u5F0F", "Light", "\u30E9\u30A4\u30C8"],
  "\u6DF1\u8272\u6A21\u5F0F": ["\u6DF1\u8272\u6A21\u5F0F", "Dark", "\u30C0\u30FC\u30AF"],
  "\u8EAB\u4EFD\u8BA4\u8BC1": ["\u8EAB\u5206\u9A57\u8B49", "Sign in", "\u672C\u4EBA\u78BA\u8A8D"],
  "\u6B22\u8FCE\u56DE\u6765": ["\u6B61\u8FCE\u56DE\u4F86", "Welcome back", "\u304A\u304B\u3048\u308A\u306A\u3055\u3044"],
  "\u767B\u5F55\u8D26\u53F7": ["\u767B\u5165\u5E33\u865F", "Sign in", "\u30ED\u30B0\u30A4\u30F3"],
  "\u767B\u5F55": ["\u767B\u5165", "Sign in", "\u30ED\u30B0\u30A4\u30F3"],
  "\u6CE8\u518C\u8D26\u53F7": ["\u8A3B\u518A\u5E33\u865F", "Create an account", "\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u4F5C\u6210"],
  "\u521B\u5EFA\u4F60\u7684\u8D26\u53F7": ["\u5EFA\u7ACB\u4F60\u7684\u5E33\u865F", "Create your account", "\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u4F5C\u6210"],
  "\u627E\u56DE\u5BC6\u7801": ["\u627E\u56DE\u5BC6\u78BC", "Recover your password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A"],
  "\u5FD8\u8BB0\u5BC6\u7801": ["\u5FD8\u8A18\u5BC6\u78BC", "Forgot password?", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u304A\u5FD8\u308C\u3067\u3059\u304B\uFF1F"],
  "\u901A\u8FC7\u90AE\u7BB1\u627E\u56DE\u5BC6\u7801": ["\u900F\u904E\u96FB\u5B50\u90F5\u4EF6\u627E\u56DE\u5BC6\u78BC", "Recover password by email", "\u30E1\u30FC\u30EB\u3067\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A"],
  "\u91CD\u53D1\u9A8C\u8BC1\u90AE\u4EF6": ["\u91CD\u5BC4\u9A57\u8B49\u90F5\u4EF6", "Resend verification email", "\u78BA\u8A8D\u30E1\u30FC\u30EB\u3092\u518D\u9001\u4FE1"],
  "\u8BBE\u7F6E\u65B0\u5BC6\u7801": ["\u8A2D\u5B9A\u65B0\u5BC6\u78BC", "Set a new password", "\u65B0\u3057\u3044\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u8A2D\u5B9A"],
  "\u8BBE\u7F6E\u9A8C\u8BC1\u5668": ["\u8A2D\u5B9A\u9A57\u8B49\u5668", "Set up an authenticator", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3092\u8A2D\u5B9A"],
  "\u9A8C\u8BC1\u4F60\u7684\u90AE\u7BB1": ["\u9A57\u8B49\u4F60\u7684\u96FB\u5B50\u90F5\u4EF6", "Verify your email address", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u78BA\u8A8D"],
  "\u786E\u8BA4\u9A8C\u8BC1\u90AE\u7BB1": ["\u78BA\u8A8D\u9A57\u8B49\u96FB\u5B50\u90F5\u4EF6", "Verify email address", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u78BA\u8A8D"],
  "\u786E\u8BA4\u4F60\u7684\u8EAB\u4EFD": ["\u78BA\u8A8D\u4F60\u7684\u8EAB\u5206", "Verify your identity", "\u672C\u4EBA\u78BA\u8A8D"],
  "\u8BFB\u53D6\u59D3\u540D\u548C\u7528\u6237\u540D": ["\u8B80\u53D6\u59D3\u540D\u548C\u4F7F\u7528\u8005\u540D\u7A31", "Read your name and username", "\u6C0F\u540D\u3068\u30E6\u30FC\u30B6\u30FC\u540D\u306E\u53D6\u5F97"],
  "\u8BFB\u53D6\u5DF2\u9A8C\u8BC1\u7684\u90AE\u7BB1": ["\u8B80\u53D6\u5DF2\u9A57\u8B49\u7684\u96FB\u5B50\u90F5\u4EF6", "Read your verified email address", "\u78BA\u8A8D\u6E08\u307F\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u306E\u53D6\u5F97"],
  "\u8BFB\u53D6\u624B\u673A\u53F7\u53CA\u5176\u9A8C\u8BC1\u72B6\u6001": ["\u8B80\u53D6\u624B\u6A5F\u865F\u78BC\u53CA\u5176\u9A57\u8B49\u72C0\u614B", "Read your phone number and verification status", "\u96FB\u8A71\u756A\u53F7\u3068\u78BA\u8A8D\u72B6\u6CC1\u306E\u53D6\u5F97"],
  "\u68C0\u67E5\u4F60\u7684\u8D44\u6E90\u8BBF\u95EE\u6743\u9650": ["\u6AA2\u67E5\u4F60\u7684\u8CC7\u6E90\u5B58\u53D6\u6B0A\u9650", "Check your access to resources", "\u30EA\u30BD\u30FC\u30B9\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u6A29\u3092\u78BA\u8A8D"],
  "\u5141\u8BB8\u5E94\u7528\u4FDD\u6301\u767B\u5F55\u72B6\u6001\uFF0C\u53EF\u968F\u65F6\u64A4\u9500": ["\u5141\u8A31\u61C9\u7528\u7A0B\u5F0F\u7DAD\u6301\u767B\u5165\u72C0\u614B\uFF0C\u53EF\u96A8\u6642\u64A4\u92B7", "Keep this app signed in until you revoke access", "\u30A2\u30AF\u30BB\u30B9\u3092\u53D6\u308A\u6D88\u3059\u307E\u3067\u30A2\u30D7\u30EA\u306E\u30ED\u30B0\u30A4\u30F3\u3092\u7DAD\u6301"],
  "\u8BF7\u5148\u5B8C\u6210\u4EBA\u673A\u9A8C\u8BC1": ["\u8ACB\u5148\u5B8C\u6210\u4EBA\u6A5F\u9A57\u8B49", "Complete the security check first", "\u5148\u306B\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u3092\u5B8C\u4E86\u3057\u3066\u304F\u3060\u3055\u3044"],
  "\u4F1A\u8BDD\u5DF2\u64A4\u9500\u3002": ["\u5DE5\u4F5C\u968E\u6BB5\u5DF2\u64A4\u92B7\u3002", "Session revoked.", "\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u53D6\u308A\u6D88\u3057\u307E\u3057\u305F\u3002"],
  "\u591A\u56E0\u7D20\u9A8C\u8BC1": ["\u591A\u91CD\u8981\u7D20\u9A57\u8B49", "Multi-factor authentication", "\u591A\u8981\u7D20\u8A8D\u8A3C"],
  "\u591A\u56E0\u7D20\u9A8C\u8BC1\u5B8C\u6210\u3002": ["\u591A\u91CD\u8981\u7D20\u9A57\u8B49\u5B8C\u6210\u3002", "Multi-factor authentication complete.", "\u591A\u8981\u7D20\u8A8D\u8A3C\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002"],
  "\u6B64\u5E94\u7528\u8981\u6C42\u591A\u56E0\u7D20\u9A8C\u8BC1\u3002": ["\u6B64\u61C9\u7528\u7A0B\u5F0F\u9700\u8981\u591A\u91CD\u8981\u7D20\u9A57\u8B49\u3002", "This app requires multi-factor authentication.", "\u3053\u306E\u30A2\u30D7\u30EA\u306B\u306F\u591A\u8981\u7D20\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002"],
  "\u8BF7\u5148\u5B8C\u6210\u4E00\u79CD\u767B\u5F55\u65B9\u5F0F\uFF0C\u518D\u5B8C\u6210\u9644\u52A0\u9A8C\u8BC1\u3002": ["\u8ACB\u5148\u5B8C\u6210\u4E00\u7A2E\u767B\u5165\u65B9\u5F0F\uFF0C\u518D\u5B8C\u6210\u9644\u52A0\u9A57\u8B49\u3002", "Sign in first, then complete the additional verification.", "\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304B\u3089\u8FFD\u52A0\u8A8D\u8A3C\u3092\u5B8C\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8BF7\u4F7F\u7528 Passkey\uFF0C\u6216\u8F93\u5165\u5BC6\u7801\u540E\u5B8C\u6210\u9A8C\u8BC1\u5668\u9A8C\u8BC1\u3002": ["\u8ACB\u4F7F\u7528 Passkey\uFF0C\u6216\u8F38\u5165\u5BC6\u78BC\u5F8C\u5B8C\u6210\u9A57\u8B49\u5668\u9A57\u8B49\u3002", "Use a passkey, or enter your password and verify with your authenticator.", "\u30D1\u30B9\u30AD\u30FC\u3092\u4F7F\u7528\u3059\u308B\u304B\u3001\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5165\u529B\u3057\u3066\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3067\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8BF7\u8F93\u5165\u5BC6\u7801\u5E76\u5B8C\u6210\u9A8C\u8BC1\u5668\u9A8C\u8BC1\u3002": ["\u8ACB\u8F38\u5165\u5BC6\u78BC\u4E26\u5B8C\u6210\u9A57\u8B49\u5668\u9A57\u8B49\u3002", "Enter your password and verify with your authenticator.", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5165\u529B\u3057\u3001\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3067\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u6388\u6743\u5E94\u7528\u8BBF\u95EE": ["\u6388\u6B0A\u61C9\u7528\u7A0B\u5F0F\u5B58\u53D6", "Authorize app access", "\u30A2\u30D7\u30EA\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u3092\u8A31\u53EF"],
  "\u4EE5 {name} \u7684\u8EAB\u4EFD\u7EE7\u7EED": ["\u4EE5 {name} \u7684\u8EAB\u5206\u7E7C\u7E8C", "Continue as {name}", "{name} \u3068\u3057\u3066\u7D9A\u884C"],
  "\u540C\u610F\u5E76\u7EE7\u7EED": ["\u540C\u610F\u4E26\u7E7C\u7E8C", "Allow and continue", "\u540C\u610F\u3057\u3066\u7D9A\u884C"],
  "\u53D6\u6D88\u6388\u6743": ["\u53D6\u6D88\u6388\u6B0A", "Deny access", "\u30A2\u30AF\u30BB\u30B9\u3092\u62D2\u5426"],
  "\u9000\u51FA\u767B\u5F55": ["\u767B\u51FA", "Sign out", "\u30ED\u30B0\u30A2\u30A6\u30C8"],
  "\u9000\u51FA\u8303\u56F4": ["\u767B\u51FA\u7BC4\u570D", "Sign-out scope", "\u30ED\u30B0\u30A2\u30A6\u30C8\u7BC4\u56F2"],
  "\u4EC5\u5F53\u524D\u5E94\u7528": ["\u50C5\u76EE\u524D\u61C9\u7528\u7A0B\u5F0F", "This app only", "\u3053\u306E\u30A2\u30D7\u30EA\u306E\u307F"],
  "\u5F53\u524D\u6D4F\u89C8\u5668\u7684\u5168\u90E8\u5E94\u7528": ["\u76EE\u524D\u700F\u89BD\u5668\u4E2D\u7684\u6240\u6709\u61C9\u7528\u7A0B\u5F0F", "All apps in this browser", "\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u30FC\u306E\u3059\u3079\u3066\u306E\u30A2\u30D7\u30EA"],
  "\u6240\u6709\u8BBE\u5907\u7684\u5168\u90E8\u5E94\u7528": ["\u6240\u6709\u88DD\u7F6E\u4E2D\u7684\u6240\u6709\u61C9\u7528\u7A0B\u5F0F", "All apps on all devices", "\u3059\u3079\u3066\u306E\u7AEF\u672B\u306E\u3059\u3079\u3066\u306E\u30A2\u30D7\u30EA"],
  "\u5C06\u6309\u6240\u9009\u8303\u56F4\u64A4\u9500\u4F1A\u8BDD\u548C\u8BBF\u95EE\u4EE4\u724C\uFF0C\u5176\u4ED6\u8BBE\u5907\u5C06\u5728\u4E0B\u6B21\u8054\u7F51\u65F6\u53D1\u73B0\u5931\u6548\u3002": ["\u5C07\u4F9D\u9078\u5B9A\u7BC4\u570D\u64A4\u92B7\u5DE5\u4F5C\u968E\u6BB5\u53CA\u5B58\u53D6\u6B0A\u6756\uFF0C\u5176\u4ED6\u88DD\u7F6E\u6703\u5728\u4E0B\u6B21\u9023\u7DDA\u6642\u767C\u73FE\u5931\u6548\u3002", "Sessions and access tokens are revoked for the selected scope. Other devices will detect this when they reconnect.", "\u9078\u629E\u3057\u305F\u7BC4\u56F2\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3068\u30A2\u30AF\u30BB\u30B9\u30C8\u30FC\u30AF\u30F3\u304C\u53D6\u308A\u6D88\u3055\u308C\u307E\u3059\u3002\u4ED6\u306E\u7AEF\u672B\u306B\u306F\u6B21\u56DE\u63A5\u7D9A\u6642\u306B\u53CD\u6620\u3055\u308C\u307E\u3059\u3002"],
  "\u786E\u8BA4\u9000\u51FA": ["\u78BA\u8A8D\u767B\u51FA", "Confirm sign-out", "\u30ED\u30B0\u30A2\u30A6\u30C8\u3092\u78BA\u8A8D"],
  "\u4F60\u5DF2\u767B\u5F55": ["\u4F60\u5DF2\u767B\u5165", "You're signed in", "\u30ED\u30B0\u30A4\u30F3\u6E08\u307F"],
  "\u6253\u5F00\u5E94\u7528\u9762\u677F": ["\u958B\u555F\u61C9\u7528\u7A0B\u5F0F\u9762\u677F", "Open app portal", "\u30A2\u30D7\u30EA\u30DD\u30FC\u30BF\u30EB\u3092\u958B\u304F"],
  "\u5E94\u7528\u4F1A\u8BDD": ["\u61C9\u7528\u7A0B\u5F0F\u5DE5\u4F5C\u968E\u6BB5", "App sessions", "\u30A2\u30D7\u30EA\u306E\u30BB\u30C3\u30B7\u30E7\u30F3"],
  "\u5F53\u524D\u4F1A\u8BDD": ["\u76EE\u524D\u5DE5\u4F5C\u968E\u6BB5", "Current session", "\u73FE\u5728\u306E\u30BB\u30C3\u30B7\u30E7\u30F3"],
  "\u5176\u4ED6\u4F1A\u8BDD": ["\u5176\u4ED6\u5DE5\u4F5C\u968E\u6BB5", "Other session", "\u4ED6\u306E\u30BB\u30C3\u30B7\u30E7\u30F3"],
  "\u5DF2\u64A4\u9500": ["\u5DF2\u64A4\u92B7", "Revoked", "\u53D6\u308A\u6D88\u3057\u6E08\u307F"],
  "\u64A4\u9500": ["\u64A4\u92B7", "Revoke", "\u53D6\u308A\u6D88\u3059"],
  "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u8D26\u53F7\u9A8C\u8BC1\u5165\u53E3\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u3002": ["\u76EE\u524D\u6C92\u6709\u53EF\u7528\u7684\u5E33\u865F\u9A57\u8B49\u65B9\u5F0F\uFF0C\u8ACB\u806F\u7D61\u7BA1\u7406\u54E1\u3002", "No account verification method is available. Contact your administrator.", "\u5229\u7528\u3067\u304D\u308B\u30A2\u30AB\u30A6\u30F3\u30C8\u78BA\u8A8D\u65B9\u6CD5\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u7BA1\u7406\u8005\u306B\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044\u3002"],
  "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u6D4F\u89C8\u5668\u767B\u5F55\u65B9\u5F0F\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u3002": ["\u76EE\u524D\u6C92\u6709\u53EF\u7528\u7684\u700F\u89BD\u5668\u767B\u5165\u65B9\u5F0F\uFF0C\u8ACB\u806F\u7D61\u7BA1\u7406\u54E1\u3002", "No browser sign-in method is available. Contact your administrator.", "\u30D6\u30E9\u30A6\u30B6\u30FC\u3067\u5229\u7528\u3067\u304D\u308B\u30ED\u30B0\u30A4\u30F3\u65B9\u6CD5\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u7BA1\u7406\u8005\u306B\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044\u3002"],
  "\u767B\u5F55\u540E\u7EE7\u7EED\u4F7F\u7528\u5E94\u7528\u3002": ["\u767B\u5165\u5F8C\u7E7C\u7E8C\u4F7F\u7528\u61C9\u7528\u7A0B\u5F0F\u3002", "Sign in to continue to the app.", "\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u30A2\u30D7\u30EA\u306E\u5229\u7528\u3092\u7D9A\u3051\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u4F7F\u7528\u90AE\u7BB1\u6CE8\u518C\uFF0C\u5B8C\u6210\u9A8C\u8BC1\u540E\u5373\u53EF\u767B\u5F55\u3002": ["\u4F7F\u7528\u96FB\u5B50\u90F5\u4EF6\u8A3B\u518A\uFF0C\u5B8C\u6210\u9A57\u8B49\u5F8C\u5373\u53EF\u767B\u5165\u3002", "Register with an email address and verify it to sign in.", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3067\u767B\u9332\u3057\u3001\u78BA\u8A8D\u5F8C\u306B\u30ED\u30B0\u30A4\u30F3\u3067\u304D\u307E\u3059\u3002"],
  "\u66F4\u65B0\u5BC6\u7801\u540E\uFF0C\u5DF2\u6709\u767B\u5F55\u4F1A\u8BDD\u4F1A\u81EA\u52A8\u64A4\u9500\u3002": ["\u66F4\u65B0\u5BC6\u78BC\u5F8C\uFF0C\u73FE\u6709\u767B\u5165\u5DE5\u4F5C\u968E\u6BB5\u6703\u81EA\u52D5\u64A4\u92B7\u3002", "Updating your password signs you out of existing sessions.", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u66F4\u65B0\u3059\u308B\u3068\u3001\u65E2\u5B58\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u30ED\u30B0\u30A2\u30A6\u30C8\u3055\u308C\u307E\u3059\u3002"],
  "\u901A\u8FC7\u90AE\u7BB1\u786E\u8BA4\u8D26\u53F7\u6240\u6709\u6743\u3002": ["\u900F\u904E\u96FB\u5B50\u90F5\u4EF6\u78BA\u8A8D\u5E33\u865F\u6240\u6709\u6B0A\u3002", "Verify account ownership by email.", "\u30E1\u30FC\u30EB\u3067\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u6240\u6709\u8005\u3092\u78BA\u8A8D\u3057\u307E\u3059\u3002"],
  "\u6B64\u5E94\u7528\u672A\u5F00\u653E\u90AE\u7BB1\u6CE8\u518C\u3002": ["\u6B64\u61C9\u7528\u7A0B\u5F0F\u672A\u958B\u653E\u96FB\u5B50\u90F5\u4EF6\u8A3B\u518A\u3002", "Email registration is unavailable for this app.", "\u3053\u306E\u30A2\u30D7\u30EA\u3067\u306F\u30E1\u30FC\u30EB\u306B\u3088\u308B\u767B\u9332\u306F\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002"],
  "\u8FD4\u56DE\u767B\u5F55": ["\u8FD4\u56DE\u767B\u5165", "Back to sign-in", "\u30ED\u30B0\u30A4\u30F3\u306B\u623B\u308B"],
  "\u91CD\u65B0\u5F00\u59CB\u767B\u5F55": ["\u91CD\u65B0\u958B\u59CB\u767B\u5165", "Start sign-in again", "\u30ED\u30B0\u30A4\u30F3\u3092\u3084\u308A\u76F4\u3059"],
  "\u90AE\u4EF6\u670D\u52A1\u5C1A\u672A\u914D\u7F6E\uFF0C\u8BF7\u8054\u7CFB\u5E94\u7528\u7BA1\u7406\u5458\u5B8C\u6210 SMTP \u8BBE\u7F6E\u3002": ["\u90F5\u4EF6\u670D\u52D9\u5C1A\u672A\u8A2D\u5B9A\uFF0C\u8ACB\u806F\u7D61\u61C9\u7528\u7A0B\u5F0F\u7BA1\u7406\u54E1\u5B8C\u6210 SMTP \u8A2D\u5B9A\u3002", "Email delivery is unavailable. Ask your app administrator to configure SMTP.", "\u30E1\u30FC\u30EB\u914D\u4FE1\u304C\u672A\u8A2D\u5B9A\u3067\u3059\u3002\u30A2\u30D7\u30EA\u7BA1\u7406\u8005\u306B SMTP \u306E\u8A2D\u5B9A\u3092\u4F9D\u983C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u7531 AntAuth \u63D0\u4F9B\u8EAB\u4EFD\u8BA4\u8BC1\u670D\u52A1": ["\u7531 AntAuth \u63D0\u4F9B\u8EAB\u5206\u9A57\u8B49\u670D\u52D9", "Authentication by AntAuth", "AntAuth \u306B\u3088\u308B\u8A8D\u8A3C"],
  "\u7EDF\u4E00\u8EAB\u4EFD\u8BA4\u8BC1": ["\u7D71\u4E00\u8EAB\u5206\u9A57\u8B49", "Unified authentication", "\u7D71\u5408\u8A8D\u8A3C"],
  "\u5916\u90E8\u8BA4\u8BC1\u6216\u7ED1\u5B9A\u672A\u5B8C\u6210\uFF0C\u8BF7\u91CD\u65B0\u53D1\u8D77\uFF1B\u5982\u6709\u8D26\u53F7\u51B2\u7A81\uFF0C\u8BF7\u5148\u5904\u7406\u539F\u8D26\u53F7\u7684\u7ED1\u5B9A\u5173\u7CFB\u3002": ["\u5916\u90E8\u9A57\u8B49\u6216\u7D81\u5B9A\u672A\u5B8C\u6210\uFF0C\u8ACB\u91CD\u8A66\u3002\u5982\u6709\u5E33\u865F\u885D\u7A81\uFF0C\u8ACB\u5148\u8655\u7406\u539F\u5E33\u865F\u7684\u7D81\u5B9A\u95DC\u4FC2\u3002", "External sign-in or linking did not complete. Try again. If accounts conflict, review the existing account links first.", "\u5916\u90E8\u8A8D\u8A3C\u307E\u305F\u306F\u9023\u643A\u304C\u5B8C\u4E86\u3057\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u30A2\u30AB\u30A6\u30F3\u30C8\u304C\u7AF6\u5408\u3059\u308B\u5834\u5408\u306F\u3001\u65E2\u5B58\u306E\u9023\u643A\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5916\u90E8\u8BA4\u8BC1\u6216\u7ED1\u5B9A\u5DF2\u5B8C\u6210\uFF0C\u8BF7\u7EE7\u7EED\u3002": ["\u5916\u90E8\u9A57\u8B49\u6216\u7D81\u5B9A\u5DF2\u5B8C\u6210\uFF0C\u8ACB\u7E7C\u7E8C\u3002", "External authentication complete. You can continue.", "\u5916\u90E8\u8A8D\u8A3C\u307E\u305F\u306F\u9023\u643A\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002\u7D9A\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8FD9\u4E2A\u57DF\u540D\u7684\u8EAB\u4EFD\u6E90\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u9009\u62E9\u5176\u4ED6\u767B\u5F55\u65B9\u5F0F\u3002": ["\u9019\u500B\u7DB2\u57DF\u7684\u8EAB\u5206\u4F86\u6E90\u66AB\u6642\u7121\u6CD5\u4F7F\u7528\uFF0C\u8ACB\u9078\u64C7\u5176\u4ED6\u767B\u5165\u65B9\u5F0F\u3002", "The identity provider for this domain is unavailable. Choose another sign-in method.", "\u3053\u306E\u30C9\u30E1\u30A4\u30F3\u306E ID \u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u306F\u73FE\u5728\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002\u4ED6\u306E\u30ED\u30B0\u30A4\u30F3\u65B9\u6CD5\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u672A\u5339\u914D\u5230\u8EAB\u4EFD\u6E90\uFF0C\u8BF7\u9009\u62E9\u5176\u4ED6\u767B\u5F55\u65B9\u5F0F\u3002": ["\u627E\u4E0D\u5230\u76F8\u7B26\u7684\u8EAB\u5206\u4F86\u6E90\uFF0C\u8ACB\u9078\u64C7\u5176\u4ED6\u767B\u5165\u65B9\u5F0F\u3002", "No identity provider matched this domain. Choose another sign-in method.", "\u3053\u306E\u30C9\u30E1\u30A4\u30F3\u306B\u5BFE\u5FDC\u3059\u308B ID \u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u4ED6\u306E\u30ED\u30B0\u30A4\u30F3\u65B9\u6CD5\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u90AE\u7BB1\u57DF\u540D\u5339\u914D\u767B\u5F55": ["\u96FB\u5B50\u90F5\u4EF6\u7DB2\u57DF\u6BD4\u5C0D\u767B\u5165", "Email domain sign-in", "\u30E1\u30FC\u30EB\u30C9\u30E1\u30A4\u30F3\u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u901A\u8FC7\u4F01\u4E1A\u90AE\u7BB1\u767B\u5F55": ["\u900F\u904E\u4F01\u696D\u96FB\u5B50\u90F5\u4EF6\u767B\u5165", "Sign in with your work email", "\u8077\u5834\u306E\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u4F01\u4E1A\u90AE\u7BB1": ["\u4F01\u696D\u96FB\u5B50\u90F5\u4EF6", "Work email", "\u8077\u5834\u306E\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9"],
  "\u6839\u636E\u90AE\u7BB1\u57DF\u540D\u9009\u62E9\u7EC4\u7EC7\u7684\u8EAB\u4EFD\u6E90\u3002": ["\u4F9D\u96FB\u5B50\u90F5\u4EF6\u7DB2\u57DF\u9078\u64C7\u7D44\u7E54\u7684\u8EAB\u5206\u4F86\u6E90\u3002", "Your email domain determines the identity provider for your organization.", "\u30E1\u30FC\u30EB\u30C9\u30E1\u30A4\u30F3\u306B\u57FA\u3065\u3044\u3066\u7D44\u7E54\u306E ID \u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u3092\u9078\u629E\u3057\u307E\u3059\u3002"],
  "\u7EE7\u7EED": ["\u7E7C\u7E8C", "Continue", "\u7D9A\u884C"],
  "\u4F7F\u7528\u5176\u4ED6\u767B\u5F55\u65B9\u5F0F": ["\u4F7F\u7528\u5176\u4ED6\u767B\u5165\u65B9\u5F0F", "Use another sign-in method", "\u5225\u306E\u65B9\u6CD5\u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u6309\u90AE\u7BB1\u57DF\u540D\u767B\u5F55": ["\u4F9D\u96FB\u5B50\u90F5\u4EF6\u7DB2\u57DF\u767B\u5165", "Sign in by email domain", "\u30E1\u30FC\u30EB\u30C9\u30E1\u30A4\u30F3\u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u59D3\u540D": ["\u59D3\u540D", "Full name", "\u6C0F\u540D"],
  "\u7528\u6237\u540D": ["\u4F7F\u7528\u8005\u540D\u7A31", "Username", "\u30E6\u30FC\u30B6\u30FC\u540D"],
  "\u90AE\u7BB1": ["\u96FB\u5B50\u90F5\u4EF6", "Email address", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9"],
  "\u624B\u673A\u53F7": ["\u624B\u6A5F\u865F\u78BC", "Phone number", "\u96FB\u8A71\u756A\u53F7"],
  "\u4F7F\u7528\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u70B9\u3001\u4E0B\u5212\u7EBF\u6216\u77ED\u6A2A\u7EBF\u3002": ["\u8ACB\u4F7F\u7528\u5B57\u6BCD\u3001\u6578\u5B57\u3001\u53E5\u9EDE\u3001\u5E95\u7DDA\u6216\u9023\u5B57\u865F\u3002", "Use letters, numbers, periods, underscores, or hyphens.", "\u82F1\u5B57\u3001\u6570\u5B57\u3001\u30D4\u30EA\u30AA\u30C9\u3001\u30A2\u30F3\u30C0\u30FC\u30B9\u30B3\u30A2\u3001\u30CF\u30A4\u30D5\u30F3\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u624B\u673A\u53F7\u8BF7\u586B\u5199\u5305\u542B\u56FD\u5BB6\u7801\u7684\u53F7\u7801\uFF0C\u4F8B\u5982 +8613800000000\u3002": ["\u8ACB\u8F38\u5165\u5305\u542B\u570B\u5BB6\u4EE3\u78BC\u7684\u624B\u6A5F\u865F\u78BC\uFF0C\u4F8B\u5982 +8613800000000\u3002", "Include the country code, for example +8613800000000.", "\u56FD\u756A\u53F7\u3092\u542B\u3081\u3066\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u4F8B\uFF1A+8613800000000\u3002"],
  "\u4F7F\u7528\u5E26\u56FD\u5BB6\u7801\u7684\u89C4\u8303\u53F7\u7801\uFF0C\u4F8B\u5982 +8613800000000\u3002": ["\u8ACB\u8F38\u5165\u5305\u542B\u570B\u5BB6\u4EE3\u78BC\u7684\u624B\u6A5F\u865F\u78BC\uFF0C\u4F8B\u5982 +8613800000000\u3002", "Include the country code, for example +8613800000000.", "\u56FD\u756A\u53F7\u3092\u542B\u3081\u3066\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u4F8B\uFF1A+8613800000000\u3002"],
  "\u8BA4\u8BC1\u624B\u673A\u53F7": ["\u9A57\u8B49\u7528\u624B\u6A5F\u865F\u78BC", "Phone number for verification", "\u8A8D\u8A3C\u7528\u306E\u96FB\u8A71\u756A\u53F7"],
  "\u5BC6\u7801": ["\u5BC6\u78BC", "Password", "\u30D1\u30B9\u30EF\u30FC\u30C9"],
  "\u65B0\u5BC6\u7801": ["\u65B0\u5BC6\u78BC", "New password", "\u65B0\u3057\u3044\u30D1\u30B9\u30EF\u30FC\u30C9"],
  "\u786E\u8BA4\u5BC6\u7801": ["\u78BA\u8A8D\u5BC6\u78BC", "Confirm password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u78BA\u8A8D"],
  "\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4\u3002": ["\u5169\u6B21\u8F38\u5165\u7684\u5BC6\u78BC\u4E0D\u4E00\u81F4\u3002", "The passwords do not match.", "\u5165\u529B\u3057\u305F\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093\u3002"],
  "\u66F4\u65B0\u5BC6\u7801": ["\u66F4\u65B0\u5BC6\u78BC", "Update password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u66F4\u65B0"],
  "\u53D1\u9001\u90AE\u4EF6": ["\u50B3\u9001\u96FB\u5B50\u90F5\u4EF6", "Send email", "\u30E1\u30FC\u30EB\u3092\u9001\u4FE1"],
  "\u4F7F\u7528 {name} \u767B\u5F55": ["\u4F7F\u7528 {name} \u767B\u5165", "Sign in with {name}", "{name} \u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u66F4\u591A\u767B\u5F55\u65B9\u5F0F": ["\u66F4\u591A\u767B\u5165\u65B9\u5F0F", "More sign-in methods", "\u305D\u306E\u4ED6\u306E\u30ED\u30B0\u30A4\u30F3\u65B9\u6CD5"],
  "\u6536\u8D77\u767B\u5F55\u65B9\u5F0F": ["\u6536\u8D77\u767B\u5165\u65B9\u5F0F", "Show fewer methods", "\u30ED\u30B0\u30A4\u30F3\u65B9\u6CD5\u3092\u6298\u308A\u305F\u305F\u3080"],
  "\u4F7F\u7528 Passkey \u9A8C\u8BC1": ["\u4F7F\u7528 Passkey \u9A57\u8B49", "Verify with a passkey", "\u30D1\u30B9\u30AD\u30FC\u3067\u8A8D\u8A3C"],
  "\u5BC6\u7801\u5DF2\u5230\u671F": ["\u5BC6\u78BC\u5DF2\u5230\u671F", "Your password has expired", "\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u6709\u52B9\u671F\u9650\u304C\u5207\u308C\u307E\u3057\u305F"],
  "\u8BF7\u8BBE\u7F6E\u65B0\u5BC6\u7801\u540E\u7EE7\u7EED\u5F53\u524D\u767B\u5F55\u3002": ["\u8ACB\u8A2D\u5B9A\u65B0\u5BC6\u78BC\u5F8C\u7E7C\u7E8C\u76EE\u524D\u7684\u767B\u5165\u3002", "Set a new password to finish signing in.", "\u30ED\u30B0\u30A4\u30F3\u3092\u7D9A\u3051\u308B\u306B\u306F\u65B0\u3057\u3044\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u767B\u5F55\u524D\u987B\u4FEE\u6539\u5BC6\u7801": ["\u767B\u5165\u524D\u9808\u4FEE\u6539\u5BC6\u78BC", "Change your password before signing in", "\u30ED\u30B0\u30A4\u30F3\u524D\u306B\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5909\u66F4"],
  "\u7BA1\u7406\u5458\u8981\u6C42\u66F4\u65B0\u5F53\u524D\u5BC6\u7801\u3002\u5B8C\u6210\u540E\u5C06\u7EE7\u7EED\u5F53\u524D\u767B\u5F55\u3002": ["\u7BA1\u7406\u54E1\u8981\u6C42\u66F4\u65B0\u76EE\u524D\u7684\u5BC6\u78BC\u3002\u5B8C\u6210\u5F8C\u5C07\u7E7C\u7E8C\u767B\u5165\u3002", "Your administrator requires a new password. Sign-in will continue after you update it.", "\u7BA1\u7406\u8005\u304C\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u66F4\u65B0\u3092\u8981\u6C42\u3057\u307E\u3057\u305F\u3002\u66F4\u65B0\u5F8C\u306B\u30ED\u30B0\u30A4\u30F3\u3092\u7D9A\u3051\u307E\u3059\u3002"],
  "\u767B\u5F55\u6539\u5BC6": ["\u767B\u5165\u6642\u4FEE\u6539\u5BC6\u78BC", "Change password at sign-in", "\u30ED\u30B0\u30A4\u30F3\u6642\u306E\u30D1\u30B9\u30EF\u30FC\u30C9\u5909\u66F4"],
  "\u6539\u5BC6\u8BF7\u6C42\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1\u5F53\u524D\u5BC6\u7801\u3002": ["\u4FEE\u6539\u5BC6\u78BC\u7684\u8ACB\u6C42\u5DF2\u5931\u6548\uFF0C\u8ACB\u91CD\u65B0\u9A57\u8B49\u76EE\u524D\u7684\u5BC6\u78BC\u3002", "The password change request expired. Verify your current password again.", "\u30D1\u30B9\u30EF\u30FC\u30C9\u5909\u66F4\u30EA\u30AF\u30A8\u30B9\u30C8\u306E\u671F\u9650\u304C\u5207\u308C\u307E\u3057\u305F\u3002\u73FE\u5728\u306E\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u9A8C\u8BC1\u8BF7\u6C42\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB\u767B\u5F55\u3002": ["\u9A57\u8B49\u8ACB\u6C42\u5DF2\u5931\u6548\uFF0C\u8ACB\u91CD\u65B0\u958B\u59CB\u767B\u5165\u3002", "The verification request expired. Start sign-in again.", "\u8A8D\u8A3C\u30EA\u30AF\u30A8\u30B9\u30C8\u306E\u671F\u9650\u304C\u5207\u308C\u307E\u3057\u305F\u3002\u30ED\u30B0\u30A4\u30F3\u3092\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u53D6\u6D88\u6539\u5BC6\u5E76\u91CD\u65B0\u767B\u5F55": ["\u53D6\u6D88\u4FEE\u6539\u5BC6\u78BC\u4E26\u91CD\u65B0\u767B\u5165", "Cancel password change and sign in again", "\u30D1\u30B9\u30EF\u30FC\u30C9\u5909\u66F4\u3092\u53D6\u308A\u6D88\u3057\u3066\u518D\u30ED\u30B0\u30A4\u30F3"],
  "\u6B63\u5728\u52A0\u8F7D": ["\u6B63\u5728\u8F09\u5165", "Loading", "\u8AAD\u307F\u8FBC\u307F\u4E2D"],
  "\u6B63\u5728\u52A0\u8F7D\u2026": ["\u6B63\u5728\u8F09\u5165\u2026", "Loading\u2026", "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026"],
  "\u786E\u8BA4": ["\u78BA\u8A8D", "Confirm", "\u78BA\u8A8D"],
  "\u53D6\u6D88": ["\u53D6\u6D88", "Cancel", "\u30AD\u30E3\u30F3\u30BB\u30EB"],
  "\u6B64\u9A8C\u8BC1\u7801\u5DF2\u8FC7\u671F\uFF0C\u53EF\u91CD\u65B0\u53D1\u9001\u3002": ["\u6B64\u9A57\u8B49\u78BC\u5DF2\u904E\u671F\uFF0C\u53EF\u91CD\u65B0\u50B3\u9001\u3002", "This code expired. Request a new one.", "\u78BA\u8A8D\u30B3\u30FC\u30C9\u306E\u6709\u52B9\u671F\u9650\u304C\u5207\u308C\u307E\u3057\u305F\u3002\u518D\u9001\u4FE1\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u53D1\u9001\u90AE\u7BB1\u767B\u5F55\u9A8C\u8BC1\u7801": ["\u50B3\u9001\u96FB\u5B50\u90F5\u4EF6\u767B\u5165\u9A57\u8B49\u78BC", "Send a sign-in code by email", "\u30ED\u30B0\u30A4\u30F3\u7528\u78BA\u8A8D\u30B3\u30FC\u30C9\u3092\u30E1\u30FC\u30EB\u3067\u9001\u4FE1"],
  "\u767B\u5F55\u90AE\u7BB1": ["\u767B\u5165\u96FB\u5B50\u90F5\u4EF6", "Sign-in email address", "\u30ED\u30B0\u30A4\u30F3\u7528\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9"],
  "\u53D6\u6D88\u90AE\u7BB1\u767B\u5F55": ["\u53D6\u6D88\u96FB\u5B50\u90F5\u4EF6\u767B\u5165", "Cancel email sign-in", "\u30E1\u30FC\u30EB\u3067\u306E\u30ED\u30B0\u30A4\u30F3\u3092\u30AD\u30E3\u30F3\u30BB\u30EB"],
  "\u9A8C\u8BC1\u90AE\u7BB1\u767B\u5F55\u9A8C\u8BC1\u7801": ["\u9A57\u8B49\u96FB\u5B50\u90F5\u4EF6\u767B\u5165\u9A57\u8B49\u78BC", "Verify email sign-in code", "\u30E1\u30FC\u30EB\u306E\u78BA\u8A8D\u30B3\u30FC\u30C9\u3092\u691C\u8A3C"],
  "\u90AE\u7BB1\u9A8C\u8BC1\u7801": ["\u96FB\u5B50\u90F5\u4EF6\u9A57\u8B49\u78BC", "Email verification code", "\u30E1\u30FC\u30EB\u306E\u78BA\u8A8D\u30B3\u30FC\u30C9"],
  "\u9A8C\u8BC1\u5E76\u767B\u5F55": ["\u9A57\u8B49\u4E26\u767B\u5165", "Verify and sign in", "\u78BA\u8A8D\u3057\u3066\u30ED\u30B0\u30A4\u30F3"],
  "\u53D1\u9001\u7ED3\u679C\u5F85\u786E\u8BA4\u3002\u53EF\u4F7F\u7528\u539F\u8BF7\u6C42\u91CD\u8BD5\u3002": ["\u50B3\u9001\u7D50\u679C\u5F85\u78BA\u8A8D\u3002\u53EF\u4F7F\u7528\u539F\u8ACB\u6C42\u91CD\u8A66\u3002", "Delivery is unconfirmed. Retry the same request.", "\u9001\u4FE1\u7D50\u679C\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u5143\u306E\u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u518D\u8A66\u884C\u3067\u304D\u307E\u3059\u3002"],
  "\u90AE\u7BB1\u9A8C\u8BC1\u7801\u767B\u5F55": ["\u96FB\u5B50\u90F5\u4EF6\u9A57\u8B49\u78BC\u767B\u5165", "Sign in with an email code", "\u30E1\u30FC\u30EB\u306E\u78BA\u8A8D\u30B3\u30FC\u30C9\u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u91CD\u8BD5\u539F\u8BF7\u6C42": ["\u91CD\u8A66\u539F\u8ACB\u6C42", "Retry the same request", "\u5143\u306E\u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u518D\u8A66\u884C"],
  "\u91CD\u65B0\u53D1\u9001": ["\u91CD\u65B0\u50B3\u9001", "Resend", "\u518D\u9001\u4FE1"],
  "\u91CD\u65B0\u53D1\u9001\uFF08{seconds} \u79D2\uFF09": ["\u91CD\u65B0\u50B3\u9001\uFF08{seconds} \u79D2\uFF09", "Resend in {seconds} s", "{seconds} \u79D2\u5F8C\u306B\u518D\u9001\u4FE1"],
  "\u53D1\u9001\u9A8C\u8BC1\u7801": ["\u50B3\u9001\u9A57\u8B49\u78BC", "Send verification code", "\u78BA\u8A8D\u30B3\u30FC\u30C9\u3092\u9001\u4FE1"],
  "\u4FDD\u5B58\u4E2A\u4EBA\u8D44\u6599": ["\u5132\u5B58\u500B\u4EBA\u8CC7\u6599", "Save profile", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3092\u4FDD\u5B58"],
  "\u8865\u5168\u4E2A\u4EBA\u8D44\u6599": ["\u88DC\u9F4A\u500B\u4EBA\u8CC7\u6599", "Complete your profile", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3092\u5165\u529B"],
  "\u8FD9\u662F\u9884\u89C8\u64CD\u4F5C\uFF0C\u4E0D\u4F1A\u53D1\u9001\u9A8C\u8BC1\u7801\u3001\u521B\u5EFA\u8D26\u53F7\u6216\u63D0\u4EA4\u8BA4\u8BC1\u3002": ["\u9019\u662F\u9810\u89BD\u64CD\u4F5C\uFF0C\u4E0D\u6703\u50B3\u9001\u9A57\u8B49\u78BC\u3001\u5EFA\u7ACB\u5E33\u865F\u6216\u63D0\u4EA4\u9A57\u8B49\u3002", "This is a preview. It won't send a code, create an account, or submit authentication.", "\u30D7\u30EC\u30D3\u30E5\u30FC\u3067\u3059\u3002\u78BA\u8A8D\u30B3\u30FC\u30C9\u306E\u9001\u4FE1\u3001\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u4F5C\u6210\u3001\u8A8D\u8A3C\u306E\u9001\u4FE1\u306F\u884C\u3044\u307E\u305B\u3093\u3002"],
  "\u81F3\u5C11 {count} \u4F4D": ["\u81F3\u5C11 {count} \u78BC", "At least {count} characters", "{count} \u6587\u5B57\u4EE5\u4E0A"],
  "\u81F3\u5C11\u4E00\u4E2A\u5927\u5199\u5B57\u6BCD": ["\u81F3\u5C11\u4E00\u500B\u5927\u5BEB\u5B57\u6BCD", "At least one uppercase letter", "\u5927\u6587\u5B57\u3092 1 \u6587\u5B57\u4EE5\u4E0A"],
  "\u81F3\u5C11\u4E00\u4E2A\u5C0F\u5199\u5B57\u6BCD": ["\u81F3\u5C11\u4E00\u500B\u5C0F\u5BEB\u5B57\u6BCD", "At least one lowercase letter", "\u5C0F\u6587\u5B57\u3092 1 \u6587\u5B57\u4EE5\u4E0A"],
  "\u81F3\u5C11\u4E00\u4E2A\u6570\u5B57": ["\u81F3\u5C11\u4E00\u500B\u6578\u5B57", "At least one number", "\u6570\u5B57\u3092 1 \u6587\u5B57\u4EE5\u4E0A"],
  "\u81F3\u5C11\u4E00\u4E2A\u7B26\u53F7": ["\u81F3\u5C11\u4E00\u500B\u7B26\u865F", "At least one symbol", "\u8A18\u53F7\u3092 1 \u6587\u5B57\u4EE5\u4E0A"],
  "\u9700\u8981\u8865\u5145\u9A8C\u8BC1\uFF1A": ["\u9700\u8981\u88DC\u5145\u9A57\u8B49\uFF1A", "Additional verification required:", "\u8FFD\u52A0\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\uFF1A"],
  "\u65B0\u7684\u6D4F\u89C8\u5668\u6216\u4FE1\u4EFB\u5230\u671F": ["\u65B0\u7684\u700F\u89BD\u5668\u6216\u4FE1\u4EFB\u5230\u671F", "New browser or expired trust", "\u65B0\u3057\u3044\u30D6\u30E9\u30A6\u30B6\u30FC\u3001\u307E\u305F\u306F\u4FE1\u983C\u306E\u6709\u52B9\u671F\u9650\u5207\u308C"],
  "\u6D4F\u89C8\u5668\u6765\u6E90 IP \u53D8\u5316": ["\u700F\u89BD\u5668\u4F86\u6E90 IP \u8B8A\u66F4", "Browser IP address changed", "\u30D6\u30E9\u30A6\u30B6\u30FC\u306E IP \u30A2\u30C9\u30EC\u30B9\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F"],
  "\u8FD1\u671F\u5BC6\u7801\u5931\u8D25": ["\u8FD1\u671F\u5BC6\u78BC\u9A57\u8B49\u5931\u6557", "Recent failed password attempts", "\u6700\u8FD1\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u5165\u529B\u306B\u5931\u6557\u3057\u307E\u3057\u305F"],
  "\u5B89\u5168\u7B56\u7565": ["\u5B89\u5168\u6027\u539F\u5247", "Security policy", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u30DD\u30EA\u30B7\u30FC"],
  "\u4F7F\u7528\u9A8C\u8BC1\u5668\u626B\u63CF\u4E8C\u7EF4\u7801\u6216\u624B\u52A8\u8F93\u5165\u5BC6\u94A5\uFF0C\u7136\u540E\u8F93\u5165\u751F\u6210\u7684 6 \u4F4D\u9A8C\u8BC1\u7801\u3002": ["\u4F7F\u7528\u9A57\u8B49\u5668\u6383\u63CF QR Code \u6216\u624B\u52D5\u8F38\u5165\u91D1\u9470\uFF0C\u7136\u5F8C\u8F38\u5165\u7522\u751F\u7684 6 \u4F4D\u6578\u9A57\u8B49\u78BC\u3002", "Scan the QR code or enter the key in your authenticator, then enter the six-digit code it generates.", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3067 QR \u30B3\u30FC\u30C9\u3092\u8AAD\u307F\u53D6\u308B\u304B\u9375\u3092\u5165\u529B\u3057\u3001\u751F\u6210\u3055\u308C\u305F 6 \u6841\u306E\u30B3\u30FC\u30C9\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8F93\u5165\u9A8C\u8BC1\u5668\u4E2D\u7684\u65B0\u9A8C\u8BC1\u7801\uFF0C\u6216\u4F7F\u7528\u4E00\u4E2A\u672A\u7528\u8FC7\u7684\u6062\u590D\u7801\u3002\u9A8C\u8BC1\u7801\u9A8C\u8BC1\u540E\u53EA\u80FD\u4F7F\u7528\u4E00\u6B21\u3002": ["\u8F38\u5165\u9A57\u8B49\u5668\u4E2D\u7684\u65B0\u9A57\u8B49\u78BC\uFF0C\u6216\u4F7F\u7528\u672A\u4F7F\u7528\u904E\u7684\u5FA9\u539F\u78BC\u3002\u9A57\u8B49\u78BC\u53EA\u80FD\u4F7F\u7528\u4E00\u6B21\u3002", "Enter a new authenticator code or an unused recovery code. Each code works only once.", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u65B0\u3057\u3044\u30B3\u30FC\u30C9\u3001\u307E\u305F\u306F\u672A\u4F7F\u7528\u306E\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5404\u30B3\u30FC\u30C9\u306F\u4E00\u5EA6\u3060\u3051\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002"],
  "\u5F00\u59CB\u8BBE\u7F6E\u9A8C\u8BC1\u5668": ["\u958B\u59CB\u8A2D\u5B9A\u9A57\u8B49\u5668", "Set up authenticator", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u8A2D\u5B9A\u3092\u958B\u59CB"],
  "\u9A8C\u8BC1\u65B9\u5F0F": ["\u9A57\u8B49\u65B9\u5F0F", "Verification method", "\u8A8D\u8A3C\u65B9\u6CD5"],
  "\u9A8C\u8BC1\u5668\u9A8C\u8BC1\u7801": ["\u9A57\u8B49\u5668\u9A57\u8B49\u78BC", "Authenticator code", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u30B3\u30FC\u30C9"],
  "\u6062\u590D\u7801": ["\u5FA9\u539F\u78BC", "Recovery code", "\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9"],
  "6 \u4F4D\u9A8C\u8BC1\u7801": ["6 \u4F4D\u6578\u9A57\u8B49\u78BC", "Six-digit code", "6 \u6841\u306E\u78BA\u8A8D\u30B3\u30FC\u30C9"],
  "\u5B8C\u6210\u9A8C\u8BC1": ["\u5B8C\u6210\u9A57\u8B49", "Verify", "\u78BA\u8A8D"],
  "\u53D6\u6D88\u56E0\u7D20\u8BBE\u7F6E": ["\u53D6\u6D88\u9A57\u8B49\u56E0\u7D20\u8A2D\u5B9A", "Cancel authenticator setup", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u8A2D\u5B9A\u3092\u30AD\u30E3\u30F3\u30BB\u30EB"],
  "\u4FDD\u5B58\u6062\u590D\u7801": ["\u5132\u5B58\u5FA9\u539F\u78BC", "Save recovery codes", "\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u4FDD\u5B58"],
  "\u9A8C\u8BC1\u5668\u4E0D\u53EF\u7528\u65F6\uFF0C\u6BCF\u4E2A\u6062\u590D\u7801\u53EF\u4F7F\u7528\u4E00\u6B21\u3002\u6062\u590D\u7801\u4EC5\u663E\u793A\u672C\u6B21\uFF0C\u8BF7\u4FDD\u5B58\u5728\u5B89\u5168\u7684\u5BC6\u7801\u7BA1\u7406\u5668\u4E2D\u3002": ["\u9A57\u8B49\u5668\u7121\u6CD5\u4F7F\u7528\u6642\uFF0C\u6BCF\u500B\u5FA9\u539F\u78BC\u53EF\u4F7F\u7528\u4E00\u6B21\u3002\u5FA9\u539F\u78BC\u53EA\u6703\u986F\u793A\u9019\u4E00\u6B21\uFF0C\u8ACB\u5132\u5B58\u5728\u5B89\u5168\u7684\u5BC6\u78BC\u7BA1\u7406\u5DE5\u5177\u4E2D\u3002", "Each recovery code works once if you lose access to your authenticator. These codes are shown only now. Save them in a trusted password manager.", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3092\u5229\u7528\u3067\u304D\u306A\u3044\u5834\u5408\u3001\u5404\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u4E00\u5EA6\u3060\u3051\u4F7F\u3048\u307E\u3059\u3002\u4ECA\u56DE\u306E\u307F\u8868\u793A\u3055\u308C\u308B\u305F\u3081\u3001\u5B89\u5168\u306A\u30D1\u30B9\u30EF\u30FC\u30C9\u30DE\u30CD\u30FC\u30B8\u30E3\u30FC\u306B\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5DF2\u590D\u5236\u6062\u590D\u7801": ["\u5DF2\u8907\u88FD\u5FA9\u539F\u78BC", "Recovery codes copied", "\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F"],
  "\u590D\u5236\u6062\u590D\u7801": ["\u8907\u88FD\u5FA9\u539F\u78BC", "Copy recovery codes", "\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u30B3\u30D4\u30FC"],
  "\u6211\u5DF2\u5B89\u5168\u4FDD\u5B58\u6062\u590D\u7801": ["\u6211\u5DF2\u59A5\u5584\u5132\u5B58\u5FA9\u539F\u78BC", "I've saved my recovery codes safely", "\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u5B89\u5168\u306B\u4FDD\u5B58\u3057\u307E\u3057\u305F"],
  "\u8D26\u53F7\u5DF2\u7ED1\u5B9A Passkey\uFF0C\u8BF7\u4F7F\u7528\u5DF2\u6709\u51ED\u636E\u9A8C\u8BC1\u3002\u8BBE\u5907\u4E0D\u53EF\u7528\u65F6\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u6838\u9A8C\u8EAB\u4EFD\u5E76\u6062\u590D\u8BBF\u95EE\u3002": ["\u5E33\u865F\u5DF2\u7D81\u5B9A Passkey\uFF0C\u8ACB\u4F7F\u7528\u73FE\u6709\u6191\u8B49\u9A57\u8B49\u3002\u7121\u6CD5\u4F7F\u7528\u88DD\u7F6E\u6642\uFF0C\u8ACB\u806F\u7D61\u7BA1\u7406\u54E1\u9A57\u8B49\u8EAB\u5206\u4E26\u6062\u5FA9\u5B58\u53D6\u3002", "A passkey is registered for this account. Use it to verify your identity. If your device is unavailable, contact your administrator for help restoring access.", "\u3053\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u306B\u306F\u30D1\u30B9\u30AD\u30FC\u304C\u767B\u9332\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u30D1\u30B9\u30AD\u30FC\u3067\u8A8D\u8A3C\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u7AEF\u672B\u3092\u5229\u7528\u3067\u304D\u306A\u3044\u5834\u5408\u306F\u3001\u30A2\u30AF\u30BB\u30B9\u306E\u5FA9\u65E7\u306B\u3064\u3044\u3066\u7BA1\u7406\u8005\u306B\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044\u3002"],
  "\u6682\u65F6\u65E0\u6CD5\u7EE7\u7EED\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002\u6062\u590D\u7801\u4ECD\u4FDD\u7559\u5728\u672C\u9875\u3002": ["\u66AB\u6642\u7121\u6CD5\u7E7C\u7E8C\uFF0C\u8ACB\u6AA2\u67E5\u7DB2\u8DEF\u5F8C\u91CD\u8A66\u3002\u5FA9\u539F\u78BC\u4ECD\u4FDD\u7559\u5728\u6B64\u9801\u3002", "Unable to continue. Check your connection and try again. Your recovery codes remain on this page.", "\u7D9A\u884C\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u63A5\u7D9A\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u306F\u3053\u306E\u30DA\u30FC\u30B8\u306B\u6B8B\u3063\u3066\u3044\u307E\u3059\u3002"],
  "\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u4FDD\u5B58\u6062\u590D\u7801\u3002": ["\u8907\u88FD\u5931\u6557\uFF0C\u8ACB\u624B\u52D5\u5132\u5B58\u5FA9\u539F\u78BC\u3002", "Copying failed. Save the recovery codes manually.", "\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u624B\u52D5\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u9A8C\u8BC1\u5668\u4E8C\u7EF4\u7801": ["\u9A57\u8B49\u5668 QR Code", "Authenticator QR code", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E QR \u30B3\u30FC\u30C9"],
  "\u9A8C\u8BC1\u5668\u5BC6\u94A5": ["\u9A57\u8B49\u5668\u91D1\u9470", "Authenticator setup key", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u8A2D\u5B9A\u30AD\u30FC"],
  "\u8BF7\u4EC5\u5728\u81EA\u5DF1\u7684\u9A8C\u8BC1\u5668\u4E2D\u4FDD\u5B58\u5BC6\u94A5\uFF0C\u4E0D\u8981\u5206\u4EAB\u6B64\u9875\u9762\u3002": ["\u8ACB\u53EA\u5728\u81EA\u5DF1\u7684\u9A57\u8B49\u5668\u4E2D\u5132\u5B58\u91D1\u9470\uFF0C\u8ACB\u52FF\u5206\u4EAB\u6B64\u9801\u3002", "Save the key only in your own authenticator. Keep this page private.", "\u8A2D\u5B9A\u30AD\u30FC\u306F\u81EA\u5206\u306E\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306B\u3060\u3051\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u3053\u306E\u30DA\u30FC\u30B8\u3092\u5171\u6709\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002"],
  "\u77ED\u4FE1\u8BA4\u8BC1": ["\u7C21\u8A0A\u9A57\u8B49", "SMS verification", "SMS \u8A8D\u8A3C"],
  "\u77ED\u4FE1\u767B\u5F55\u3001\u6CE8\u518C\u6216\u627E\u56DE": ["\u7C21\u8A0A\u767B\u5165\u3001\u8A3B\u518A\u6216\u627E\u56DE\u5BC6\u78BC", "Sign in, register, or recover with SMS", "SMS \u3067\u30ED\u30B0\u30A4\u30F3\u3001\u767B\u9332\u3001\u307E\u305F\u306F\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A"],
  "\u901A\u8FC7\u77ED\u4FE1\u627E\u56DE\u5BC6\u7801": ["\u900F\u904E\u7C21\u8A0A\u627E\u56DE\u5BC6\u78BC", "Recover password by SMS", "SMS \u3067\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A"],
  "\u77ED\u4FE1\u9A8C\u8BC1\u7801\u767B\u5F55\u6216\u6CE8\u518C": ["\u4F7F\u7528\u7C21\u8A0A\u9A57\u8B49\u78BC\u767B\u5165\u6216\u8A3B\u518A", "Sign in or register with an SMS code", "SMS \u78BA\u8A8D\u30B3\u30FC\u30C9\u3067\u30ED\u30B0\u30A4\u30F3\u307E\u305F\u306F\u767B\u9332"],
  "\u4F7F\u7528\u5F53\u524D\u5DF2\u9A8C\u8BC1\u53F7\u7801\u91CD\u7F6E\u5BC6\u7801\u3002\u5DF2\u914D\u7F6E\u9A8C\u8BC1\u5668\u7684\u8D26\u53F7\u8FD8\u987B\u5B8C\u6210\u9A8C\u8BC1\uFF1B\u6210\u529F\u540E\u6240\u6709\u65E7\u4F1A\u8BDD\u9000\u51FA\u3002": ["\u4F7F\u7528\u76EE\u524D\u5DF2\u9A57\u8B49\u7684\u865F\u78BC\u91CD\u8A2D\u5BC6\u78BC\u3002\u5DF2\u8A2D\u5B9A\u9A57\u8B49\u5668\u7684\u5E33\u865F\u9084\u9808\u901A\u904E\u9A57\u8B49\u3002\u91CD\u8A2D\u5F8C\u6703\u767B\u51FA\u6240\u6709\u820A\u5DE5\u4F5C\u968E\u6BB5\u3002", "Reset your password using your verified phone number. If you have an authenticator, verify with it as well. Resetting signs out existing sessions.", "\u78BA\u8A8D\u6E08\u307F\u306E\u96FB\u8A71\u756A\u53F7\u3067\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A\u3057\u307E\u3059\u3002\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3092\u8A2D\u5B9A\u6E08\u307F\u306E\u5834\u5408\u306F\u8FFD\u52A0\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002\u518D\u8A2D\u5B9A\u3059\u308B\u3068\u3001\u65E2\u5B58\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u30ED\u30B0\u30A2\u30A6\u30C8\u3055\u308C\u307E\u3059\u3002"],
  "\u9996\u6B21\u4F7F\u7528\u7684\u53F7\u7801\u4F1A\u6309\u6CE8\u518C\u7B56\u7565\u521B\u5EFA\u8D26\u53F7\uFF0C\u4E4B\u540E\u7EE7\u7EED\u786E\u8BA4\u534F\u8BAE\u5E76\u5B8C\u5584\u4E2A\u4EBA\u8D44\u6599\u3002\u5DF2\u6709\u8D26\u53F7\u987B\u4F7F\u7528\u5F53\u524D\u5DF2\u9A8C\u8BC1\u53F7\u7801\u3002": ["\u7B2C\u4E00\u6B21\u4F7F\u7528\u7684\u865F\u78BC\u6703\u4F9D\u8A3B\u518A\u539F\u5247\u5EFA\u7ACB\u5E33\u865F\uFF0C\u63A5\u8457\u78BA\u8A8D\u5354\u8B70\u4E26\u88DC\u9F4A\u500B\u4EBA\u8CC7\u6599\u3002\u73FE\u6709\u5E33\u865F\u9808\u4F7F\u7528\u76EE\u524D\u5DF2\u9A57\u8B49\u7684\u865F\u78BC\u3002", "If registration is allowed, a new phone number can create an account. You'll then review the agreements and complete your profile. For an existing account, use its verified number.", "\u767B\u9332\u304C\u8A31\u53EF\u3055\u308C\u3066\u3044\u308B\u5834\u5408\u3001\u65B0\u3057\u3044\u96FB\u8A71\u756A\u53F7\u3067\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u4F5C\u6210\u3067\u304D\u307E\u3059\u3002\u305D\u306E\u5F8C\u3001\u898F\u7D04\u306E\u78BA\u8A8D\u3068\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u306E\u5165\u529B\u3092\u884C\u3063\u3066\u304F\u3060\u3055\u3044\u3002\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3067\u306F\u78BA\u8A8D\u6E08\u307F\u306E\u96FB\u8A71\u756A\u53F7\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u767B\u5F55\u53EA\u63A5\u53D7\u5F53\u524D\u5DF2\u9A8C\u8BC1\u53F7\u7801\u3002\u65B0\u7528\u6237\u8BF7\u9009\u62E9\u624B\u673A\u53F7\u6CE8\u518C\uFF0C\u6CE8\u518C\u540E\u53EF\u4F7F\u7528\u77ED\u4FE1\u9A8C\u8BC1\u7801\u767B\u5F55\u3002": ["\u8ACB\u4F7F\u7528\u76EE\u524D\u5DF2\u9A57\u8B49\u7684\u865F\u78BC\u767B\u5165\u3002\u65B0\u4F7F\u7528\u8005\u53EF\u5148\u7528\u624B\u6A5F\u865F\u78BC\u8A3B\u518A\uFF0C\u518D\u4EE5\u7C21\u8A0A\u9A57\u8B49\u78BC\u767B\u5165\u3002", "Sign in with your verified number. New users can register with a phone number before signing in with an SMS code.", "\u78BA\u8A8D\u6E08\u307F\u306E\u96FB\u8A71\u756A\u53F7\u3067\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u65B0\u898F\u30E6\u30FC\u30B6\u30FC\u306F\u96FB\u8A71\u756A\u53F7\u3067\u767B\u9332\u5F8C\u3001SMS \u78BA\u8A8D\u30B3\u30FC\u30C9\u3067\u30ED\u30B0\u30A4\u30F3\u3067\u304D\u307E\u3059\u3002"],
  "\u7533\u8BF7\u767B\u5F55\u77ED\u4FE1": ["\u7533\u8ACB\u767B\u5165\u7C21\u8A0A", "Request a sign-in SMS", "\u30ED\u30B0\u30A4\u30F3\u7528 SMS \u3092\u30EA\u30AF\u30A8\u30B9\u30C8"],
  "\u77ED\u4FE1\u8BA4\u8BC1\u7528\u9014": ["\u7C21\u8A0A\u9A57\u8B49\u7528\u9014", "SMS verification purpose", "SMS \u8A8D\u8A3C\u306E\u76EE\u7684"],
  "\u767B\u5F55\u6216\u81EA\u52A8\u6CE8\u518C": ["\u767B\u5165\u6216\u81EA\u52D5\u8A3B\u518A", "Sign in or register automatically", "\u30ED\u30B0\u30A4\u30F3\u307E\u305F\u306F\u81EA\u52D5\u767B\u9332"],
  "\u767B\u5F55\u5DF2\u6709\u8D26\u53F7": ["\u767B\u5165\u73FE\u6709\u5E33\u865F", "Sign in to an existing account", "\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u6CE8\u518C\u624B\u673A\u53F7\u8D26\u53F7": ["\u4EE5\u624B\u6A5F\u865F\u78BC\u8A3B\u518A\u5E33\u865F", "Register with a phone number", "\u96FB\u8A71\u756A\u53F7\u3067\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u767B\u9332"],
  "\u627E\u56DE\u6216\u91CD\u7F6E\u5BC6\u7801": ["\u627E\u56DE\u6216\u91CD\u8A2D\u5BC6\u78BC", "Recover or reset password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A"],
  "\u53D1\u9001\u7ED3\u679C\u672A\u77E5\uFF0C\u8BF7\u786E\u8BA4\u539F\u8BF7\u6C42\u6216\u53D6\u6D88\u3002\u786E\u8BA4\u539F\u8BF7\u6C42\u4E0D\u4F1A\u91CD\u590D\u53D1\u9001\u3002": ["\u50B3\u9001\u7D50\u679C\u672A\u77E5\uFF0C\u8ACB\u78BA\u8A8D\u539F\u8ACB\u6C42\u6216\u53D6\u6D88\u3002\u78BA\u8A8D\u539F\u8ACB\u6C42\u4E0D\u6703\u91CD\u8907\u50B3\u9001\u3002", "Delivery is unconfirmed. Check the original request or cancel. Checking doesn't send another SMS.", "\u9001\u4FE1\u7D50\u679C\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u5143\u306E\u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u78BA\u8A8D\u3059\u308B\u304B\u3001\u30AD\u30E3\u30F3\u30BB\u30EB\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u78BA\u8A8D\u3057\u3066\u3082\u518D\u9001\u4FE1\u3055\u308C\u307E\u305B\u3093\u3002"],
  "\u786E\u8BA4\u539F\u77ED\u4FE1\u8BF7\u6C42": ["\u78BA\u8A8D\u539F\u7C21\u8A0A\u8ACB\u6C42", "Check the original SMS request", "\u5143\u306E SMS \u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u78BA\u8A8D"],
  "\u53D1\u9001\u627E\u56DE\u77ED\u4FE1": ["\u50B3\u9001\u5BC6\u78BC\u5FA9\u539F\u7C21\u8A0A", "Send recovery SMS", "\u30D1\u30B9\u30EF\u30FC\u30C9\u518D\u8A2D\u5B9A\u7528 SMS \u3092\u9001\u4FE1"],
  "\u53D1\u9001\u767B\u5F55\u77ED\u4FE1": ["\u50B3\u9001\u767B\u5165\u7C21\u8A0A", "Send sign-in SMS", "\u30ED\u30B0\u30A4\u30F3\u7528 SMS \u3092\u9001\u4FE1"],
  "\u786E\u8BA4\u53D1\u9001\u7ED3\u679C": ["\u78BA\u8A8D\u50B3\u9001\u7D50\u679C", "Check delivery", "\u9001\u4FE1\u7D50\u679C\u3092\u78BA\u8A8D"],
  "\u786E\u8BA4\u77ED\u4FE1\u8BA4\u8BC1": ["\u78BA\u8A8D\u7C21\u8A0A\u9A57\u8B49", "Confirm SMS verification", "SMS \u8A8D\u8A3C\u3092\u78BA\u8A8D"],
  "\u627E\u56DE\u77ED\u4FE1\u9A8C\u8BC1\u7801": ["\u5FA9\u539F\u7C21\u8A0A\u9A57\u8B49\u78BC", "SMS recovery code", "\u518D\u8A2D\u5B9A\u7528 SMS \u78BA\u8A8D\u30B3\u30FC\u30C9"],
  "\u767B\u5F55\u77ED\u4FE1\u9A8C\u8BC1\u7801": ["\u767B\u5165\u7C21\u8A0A\u9A57\u8B49\u78BC", "SMS sign-in code", "\u30ED\u30B0\u30A4\u30F3\u7528 SMS \u78BA\u8A8D\u30B3\u30FC\u30C9"],
  "\u624B\u673A\u53F7\u8D26\u53F7\u59D3\u540D": ["\u624B\u6A5F\u865F\u78BC\u5E33\u865F\u59D3\u540D", "Name for this account", "\u3053\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u6C0F\u540D"],
  "\u624B\u673A\u53F7\u8D26\u53F7\u5BC6\u7801\uFF08\u53EF\u9009\uFF09": ["\u624B\u6A5F\u865F\u78BC\u5E33\u865F\u5BC6\u78BC\uFF08\u9078\u586B\uFF09", "Password for this account (optional)", "\u3053\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u30D1\u30B9\u30EF\u30FC\u30C9\uFF08\u4EFB\u610F\uFF09"],
  "\u7559\u7A7A\u4F7F\u7528\u77ED\u4FE1\u767B\u5F55\uFF1B\u5BC6\u7801\u767B\u5F55\u4ECD\u9700\u7BA1\u7406\u5458\u5355\u72EC\u5F00\u542F\u3002": ["\u7559\u7A7A\u5373\u53EF\u4F7F\u7528\u7C21\u8A0A\u767B\u5165\u3002\u5BC6\u78BC\u767B\u5165\u9808\u7531\u7BA1\u7406\u54E1\u53E6\u884C\u958B\u555F\u3002", "Leave blank to sign in with SMS. Your administrator must enable password sign-in separately.", "\u7A7A\u6B04\u306E\u307E\u307E\u306B\u3059\u308B\u3068 SMS \u3067\u30ED\u30B0\u30A4\u30F3\u3057\u307E\u3059\u3002\u30D1\u30B9\u30EF\u30FC\u30C9\u30ED\u30B0\u30A4\u30F3\u306F\u7BA1\u7406\u8005\u306B\u3088\u308B\u5225\u9014\u8A2D\u5B9A\u304C\u5FC5\u8981\u3067\u3059\u3002"],
  "\u77ED\u4FE1\u627E\u56DE\u65B0\u5BC6\u7801": ["\u7C21\u8A0A\u5FA9\u539F\u7684\u65B0\u5BC6\u78BC", "New password for SMS recovery", "SMS \u518D\u8A2D\u5B9A\u7528\u306E\u65B0\u3057\u3044\u30D1\u30B9\u30EF\u30FC\u30C9"],
  "\u5BC6\u7801\u627E\u56DE\u5B89\u5168\u9A8C\u8BC1\u65B9\u5F0F": ["\u5BC6\u78BC\u5FA9\u539F\u7684\u5B89\u5168\u9A57\u8B49\u65B9\u5F0F", "Password recovery verification method", "\u30D1\u30B9\u30EF\u30FC\u30C9\u518D\u8A2D\u5B9A\u306E\u8A8D\u8A3C\u65B9\u6CD5"],
  "\u5BC6\u7801\u627E\u56DE\u9A8C\u8BC1\u7801\u6216\u6062\u590D\u7801": ["\u5BC6\u78BC\u5FA9\u539F\u9A57\u8B49\u78BC\u6216\u5FA9\u539F\u78BC", "Verification or recovery code", "\u78BA\u8A8D\u30B3\u30FC\u30C9\u307E\u305F\u306F\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9"],
  "\u5DF2\u914D\u7F6E\u9A8C\u8BC1\u5668\u65F6\u987B\u586B\u5199\uFF1B\u672A\u914D\u7F6E\u53EF\u7559\u7A7A\u3002": ["\u5DF2\u8A2D\u5B9A\u9A57\u8B49\u5668\u6642\u9808\u586B\u5BEB\uFF0C\u672A\u8A2D\u5B9A\u6642\u53EF\u7559\u7A7A\u3002", "Required if you've set up an authenticator. Otherwise, leave this blank.", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3092\u8A2D\u5B9A\u6E08\u307F\u306E\u5834\u5408\u306B\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u672A\u8A2D\u5B9A\u306E\u5834\u5408\u306F\u7A7A\u6B04\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u786E\u8BA4\u91CD\u7F6E\u5BC6\u7801": ["\u78BA\u8A8D\u91CD\u8A2D\u5BC6\u78BC", "Confirm password reset", "\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u518D\u8A2D\u5B9A\u3092\u78BA\u8A8D"],
  "\u786E\u8BA4\u5E76\u6CE8\u518C\u624B\u673A\u53F7\u8D26\u53F7": ["\u78BA\u8A8D\u4E26\u8A3B\u518A\u624B\u6A5F\u865F\u78BC\u5E33\u865F", "Verify and register with this number", "\u78BA\u8A8D\u3057\u3066\u3053\u306E\u96FB\u8A71\u756A\u53F7\u3067\u767B\u9332"],
  "\u786E\u8BA4\u5E76\u77ED\u4FE1\u767B\u5F55": ["\u78BA\u8A8D\u4E26\u4EE5\u7C21\u8A0A\u767B\u5165", "Verify and sign in by SMS", "\u78BA\u8A8D\u3057\u3066 SMS \u3067\u30ED\u30B0\u30A4\u30F3"],
  "\u53D6\u6D88\u672C\u6B21\u77ED\u4FE1\u8BA4\u8BC1": ["\u53D6\u6D88\u672C\u6B21\u7C21\u8A0A\u9A57\u8B49", "Cancel SMS verification", "SMS \u8A8D\u8A3C\u3092\u30AD\u30E3\u30F3\u30BB\u30EB"],
  "\u539F\u77ED\u4FE1\u8BA4\u8BC1\u5DF2\u53D6\u6D88\uFF0C\u53EF\u4EE5\u91CD\u65B0\u7533\u8BF7\u3002": ["\u5DF2\u53D6\u6D88\u539F\u7C21\u8A0A\u9A57\u8B49\uFF0C\u53EF\u91CD\u65B0\u7533\u8ACB\u3002", "SMS verification canceled. You can request a new code.", "SMS \u8A8D\u8A3C\u3092\u30AD\u30E3\u30F3\u30BB\u30EB\u3057\u307E\u3057\u305F\u3002\u65B0\u3057\u3044\u30B3\u30FC\u30C9\u3092\u30EA\u30AF\u30A8\u30B9\u30C8\u3067\u304D\u307E\u3059\u3002"],
  "\u4EBA\u673A\u9A8C\u8BC1": ["\u4EBA\u6A5F\u9A57\u8B49", "Security check", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D"],
  "\u4EBA\u673A\u9A8C\u8BC1\u7EC4\u4EF6\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5": ["\u4EBA\u6A5F\u9A57\u8B49\u66AB\u6642\u7121\u6CD5\u4F7F\u7528\uFF0C\u8ACB\u6AA2\u67E5\u7DB2\u8DEF\u5F8C\u91CD\u8A66", "The security check is unavailable. Check your connection and try again.", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002\u63A5\u7D9A\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u4EBA\u673A\u9A8C\u8BC1\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1": ["\u4EBA\u6A5F\u9A57\u8B49\u5DF2\u904E\u671F\uFF0C\u8ACB\u91CD\u65B0\u9A57\u8B49", "The security check expired. Try again.", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u306E\u6709\u52B9\u671F\u9650\u304C\u5207\u308C\u307E\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u4EBA\u673A\u9A8C\u8BC1\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1": ["\u4EBA\u6A5F\u9A57\u8B49\u5931\u6557\uFF0C\u8ACB\u91CD\u65B0\u9A57\u8B49", "The security check failed. Try again.", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u4EBA\u673A\u9A8C\u8BC1\u8D85\u65F6\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1": ["\u4EBA\u6A5F\u9A57\u8B49\u903E\u6642\uFF0C\u8ACB\u91CD\u65B0\u9A57\u8B49", "The security check timed out. Try again.", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u304C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\u3057\u307E\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5F53\u524D\u6D4F\u89C8\u5668\u6682\u4E0D\u652F\u6301\u4EBA\u673A\u9A8C\u8BC1\uFF0C\u8BF7\u66F4\u6362\u6D4F\u89C8\u5668": ["\u76EE\u524D\u7684\u700F\u89BD\u5668\u4E0D\u652F\u63F4\u4EBA\u6A5F\u9A57\u8B49\uFF0C\u8ACB\u4F7F\u7528\u5176\u4ED6\u700F\u89BD\u5668", "This browser does not support the security check. Try another browser.", "\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u30FC\u3067\u306F\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002\u5225\u306E\u30D6\u30E9\u30A6\u30B6\u30FC\u3092\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002"],
  "\u4EBA\u673A\u9A8C\u8BC1\u5DF2\u5B8C\u6210": ["\u4EBA\u6A5F\u9A57\u8B49\u5DF2\u5B8C\u6210", "Security check complete", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F"],
  "\u91CD\u65B0\u9A8C\u8BC1": ["\u91CD\u65B0\u9A57\u8B49", "Verify again", "\u518D\u5EA6\u78BA\u8A8D"],
  "\u91CD\u8BD5\u4EBA\u673A\u9A8C\u8BC1": ["\u91CD\u8A66\u4EBA\u6A5F\u9A57\u8B49", "Retry security check", "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u78BA\u8A8D\u3092\u518D\u8A66\u884C"],
  "\u5305\u542B\u5B57\u6BCD": ["\u5305\u542B\u5B57\u6BCD", "Include a letter", "\u82F1\u5B57\u3092\u542B\u3081\u308B"],
  "\u5305\u542B\u6570\u5B57": ["\u5305\u542B\u6578\u5B57", "Include a number", "\u6570\u5B57\u3092\u542B\u3081\u308B"],
  "\u5305\u542B\u5927\u5199\u5B57\u6BCD": ["\u5305\u542B\u5927\u5BEB\u5B57\u6BCD", "Include an uppercase letter", "\u5927\u6587\u5B57\u3092\u542B\u3081\u308B"],
  "\u5305\u542B\u5C0F\u5199\u5B57\u6BCD": ["\u5305\u542B\u5C0F\u5BEB\u5B57\u6BCD", "Include a lowercase letter", "\u5C0F\u6587\u5B57\u3092\u542B\u3081\u308B"],
  "\u5305\u542B\u7279\u6B8A\u5B57\u7B26": ["\u5305\u542B\u7279\u6B8A\u5B57\u5143", "Include a special character", "\u7279\u6B8A\u6587\u5B57\u3092\u542B\u3081\u308B"],
  "\u9A8C\u8BC1\u5668\u7BA1\u7406": ["\u9A57\u8B49\u5668\u7BA1\u7406", "Authenticator settings", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u7BA1\u7406"],
  "\u9A8C\u8BC1\u5668": ["\u9A57\u8B49\u5668", "Authenticator", "\u8A8D\u8A3C\u30A2\u30D7\u30EA"],
  "\u5DF2\u542F\u7528\u3002\u66F4\u65B0\u6062\u590D\u7801\u6216\u79FB\u9664\u9A8C\u8BC1\u5668\u4F1A\u64A4\u9500\u5176\u4ED6\u8BBE\u5907\u7684\u767B\u5F55\u3002": ["\u5DF2\u555F\u7528\u3002\u66F4\u65B0\u5FA9\u539F\u78BC\u6216\u79FB\u9664\u9A57\u8B49\u5668\u6703\u767B\u51FA\u5176\u4ED6\u88DD\u7F6E\u3002", "Enabled. Updating recovery codes or removing the authenticator signs out other devices.", "\u6709\u52B9\u3067\u3059\u3002\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u306E\u66F4\u65B0\u3084\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u524A\u9664\u3092\u884C\u3046\u3068\u3001\u4ED6\u306E\u7AEF\u672B\u304B\u3089\u30ED\u30B0\u30A2\u30A6\u30C8\u3057\u307E\u3059\u3002"],
  "\u542F\u7528\u540E\uFF0C\u6BCF\u6B21\u5BC6\u7801\u767B\u5F55\u8FD8\u9700\u8F93\u5165\u9A8C\u8BC1\u5668\u9A8C\u8BC1\u7801\u6216\u6062\u590D\u7801\u3002": ["\u555F\u7528\u5F8C\uFF0C\u6BCF\u6B21\u4F7F\u7528\u5BC6\u78BC\u767B\u5165\u90FD\u9808\u8F38\u5165\u9A57\u8B49\u5668\u9A57\u8B49\u78BC\u6216\u5FA9\u539F\u78BC\u3002", "When enabled, you'll need an authenticator or recovery code each time you sign in with a password.", "\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u30D1\u30B9\u30EF\u30FC\u30C9\u3067\u30ED\u30B0\u30A4\u30F3\u3059\u308B\u305F\u3073\u306B\u8A8D\u8A3C\u30A2\u30D7\u30EA\u306E\u30B3\u30FC\u30C9\u304B\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u304C\u5FC5\u8981\u3067\u3059\u3002"],
  "\u672C\u6B21\u56E0\u7D20\u53D8\u66F4\u5B8C\u6210\u540E\uFF0C\u6240\u6709\u65E7\u4F1A\u8BDD\u5C06\u9000\u51FA\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002": ["\u5B8C\u6210\u9A57\u8B49\u56E0\u7D20\u8B8A\u66F4\u5F8C\uFF0C\u6240\u6709\u820A\u5DE5\u4F5C\u968E\u6BB5\u6703\u767B\u51FA\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165\u3002", "Changing this factor signs you out of all existing sessions. Sign in again afterward.", "\u8A8D\u8A3C\u8981\u7D20\u3092\u5909\u66F4\u3059\u308B\u3068\u65E2\u5B58\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u304B\u3089\u30ED\u30B0\u30A2\u30A6\u30C8\u3057\u307E\u3059\u3002\u305D\u306E\u5F8C\u3001\u518D\u5EA6\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u91CD\u65B0\u8F93\u5165\u5BC6\u7801": ["\u91CD\u65B0\u8F38\u5165\u5BC6\u78BC", "Re-enter your password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u5165\u529B"],
  "\u6B64\u64CD\u4F5C\u9700\u8981\u6700\u8FD1 5 \u5206\u949F\u5185\u5B8C\u6210\u5916\u90E8\u8EAB\u4EFD\u8BA4\u8BC1\u3002": ["\u6B64\u64CD\u4F5C\u9700\u8981\u6700\u8FD1 5 \u5206\u9418\u5167\u5B8C\u6210\u5916\u90E8\u8EAB\u5206\u9A57\u8B49\u3002", "This action requires external authentication within the last five minutes.", "\u3053\u306E\u64CD\u4F5C\u306B\u306F\u3001\u76F4\u8FD1 5 \u5206\u4EE5\u5185\u306E\u5916\u90E8\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002"],
  "\u9A8C\u8BC1\u7801\u6216\u6062\u590D\u7801": ["\u9A57\u8B49\u78BC\u6216\u5FA9\u539F\u78BC", "Verification or recovery code", "\u78BA\u8A8D\u30B3\u30FC\u30C9\u307E\u305F\u306F\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9"],
  "\u66F4\u65B0\u6062\u590D\u7801": ["\u66F4\u65B0\u5FA9\u539F\u78BC", "Update recovery codes", "\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u66F4\u65B0"],
  "\u79FB\u9664\u9A8C\u8BC1\u5668": ["\u79FB\u9664\u9A57\u8B49\u5668", "Remove authenticator", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3092\u524A\u9664"],
  "\u542F\u7528\u9A8C\u8BC1\u5668": ["\u555F\u7528\u9A57\u8B49\u5668", "Enable authenticator", "\u8A8D\u8A3C\u30A2\u30D7\u30EA\u3092\u6709\u52B9\u5316"],
  "\u5DE5\u4F5C\u7A7A\u95F4\u8981\u6C42\u542F\u7528\u591A\u56E0\u7D20\u9A8C\u8BC1\u3002": ["\u5DE5\u4F5C\u7A7A\u9593\u8981\u6C42\u555F\u7528\u591A\u91CD\u8981\u7D20\u9A57\u8B49\u3002", "This workspace requires multi-factor authentication.", "\u3053\u306E\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u306B\u306F\u591A\u8981\u7D20\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002"],
  "\u6700\u8FD1 5 \u5206\u949F\u5185\u5DF2\u5B8C\u6210\u591A\u56E0\u7D20\u9A8C\u8BC1\u65F6\u53EF\u7559\u7A7A\uFF0C\u5426\u5219\u9700\u8F93\u5165\u65B0\u7684\u9A8C\u8BC1\u7801\u6216\u672A\u7528\u8FC7\u7684\u6062\u590D\u7801\u3002": ["\u6700\u8FD1 5 \u5206\u9418\u5167\u5DF2\u5B8C\u6210\u591A\u91CD\u8981\u7D20\u9A57\u8B49\u6642\u53EF\u7559\u7A7A\uFF0C\u5426\u5247\u9808\u8F38\u5165\u65B0\u7684\u9A57\u8B49\u78BC\u6216\u672A\u4F7F\u7528\u904E\u7684\u5FA9\u539F\u78BC\u3002", "Leave blank if you completed multi-factor authentication in the last five minutes. Otherwise, enter a new code or unused recovery code.", "\u76F4\u8FD1 5 \u5206\u4EE5\u5185\u306B\u591A\u8981\u7D20\u8A8D\u8A3C\u3092\u5B8C\u4E86\u3057\u3066\u3044\u308B\u5834\u5408\u306F\u7A7A\u6B04\u306B\u3067\u304D\u307E\u3059\u3002\u305D\u308C\u4EE5\u5916\u306E\u5834\u5408\u306F\u65B0\u3057\u3044\u30B3\u30FC\u30C9\u304B\u672A\u4F7F\u7528\u306E\u30EA\u30AB\u30D0\u30EA\u30FC\u30B3\u30FC\u30C9\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u786E\u8BA4\u767B\u5F55\u534F\u8BAE": ["\u78BA\u8A8D\u767B\u5165\u5354\u8B70", "Review sign-in agreements", "\u30ED\u30B0\u30A4\u30F3\u898F\u7D04\u3092\u78BA\u8A8D"],
  "\u786E\u8BA4\u6CE8\u518C\u534F\u8BAE": ["\u78BA\u8A8D\u8A3B\u518A\u5354\u8B70", "Review registration agreements", "\u767B\u9332\u898F\u7D04\u3092\u78BA\u8A8D"],
  "\u6211\u5DF2\u9605\u8BFB\u5E76\u540C\u610F\u300A{title}\u300B": ["\u6211\u5DF2\u95B1\u8B80\u4E26\u540C\u610F\u300A{title}\u300B", "I have read and agree to {title}", "\u300C{title}\u300D\u3092\u8AAD\u307F\u3001\u540C\u610F\u3057\u307E\u3059"],
  "\uFF08\u5FC5\u9009\uFF09": ["\uFF08\u5FC5\u9078\uFF09", " (required)", "\uFF08\u5FC5\u9808\uFF09"],
  "\uFF08\u53EF\u9009\uFF09": ["\uFF08\u9078\u586B\uFF09", " (optional)", "\uFF08\u4EFB\u610F\uFF09"],
  "\u67E5\u770B\u534F\u8BAE {title}": ["\u67E5\u770B\u5354\u8B70 {title}", "Read {title}", "\u300C{title}\u300D\u3092\u8AAD\u3080"],
  "\u67E5\u770B\u6B63\u6587": ["\u67E5\u770B\u6B63\u6587", "Read agreement", "\u898F\u7D04\u3092\u8AAD\u3080"],
  "\u6253\u5F00\u534F\u8BAE\u539F\u6587": ["\u958B\u555F\u5354\u8B70\u539F\u6587", "Open original agreement", "\u898F\u7D04\u306E\u539F\u6587\u3092\u958B\u304F"],
  "\u5173\u95ED": ["\u95DC\u9589", "Close", "\u9589\u3058\u308B"],
  "\u7EE7\u7EED\u524D\u8BF7\u9605\u8BFB\u5E76\u786E\u8BA4\u5F53\u524D\u7248\u672C\u7684\u534F\u8BAE\u3002": ["\u7E7C\u7E8C\u524D\u8ACB\u95B1\u8B80\u4E26\u78BA\u8A8D\u76EE\u524D\u7248\u672C\u7684\u5354\u8B70\u3002", "Read and accept the current agreements before continuing.", "\u7D9A\u884C\u3059\u308B\u524D\u306B\u3001\u73FE\u5728\u306E\u898F\u7D04\u3092\u8AAD\u307F\u3001\u540C\u610F\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u4E2A\u4EBA\u8D44\u6599\u5DF2\u4FDD\u5B58\u3002": ["\u500B\u4EBA\u8CC7\u6599\u5DF2\u5132\u5B58\u3002", "Profile saved.", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002"],
  "\u4E2A\u4EBA\u8D44\u6599\u4E0E\u8D26\u53F7\u5B89\u5168": ["\u500B\u4EBA\u8CC7\u6599\u8207\u5E33\u865F\u5B89\u5168\u6027", "Profile and account security", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3068\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u5B89\u5168\u6027"],
  "\u4E2A\u4EBA\u8D44\u6599": ["\u500B\u4EBA\u8CC7\u6599", "Profile", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB"],
  "\u8D44\u6599\u8BF4\u660E": ["\u8CC7\u6599\u8AAA\u660E", "Profile description", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u306E\u8AAC\u660E"],
  "\u90AE\u7BB1\uFF1A": ["\u96FB\u5B50\u90F5\u4EF6\uFF1A", "Email:", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\uFF1A"],
  "\u624B\u673A\u53F7\uFF1A": ["\u624B\u6A5F\u865F\u78BC\uFF1A", "Phone:", "\u96FB\u8A71\u756A\u53F7\uFF1A"],
  "\u7528\u6237\u540D\uFF1A": ["\u4F7F\u7528\u8005\u540D\u7A31\uFF1A", "Username:", "\u30E6\u30FC\u30B6\u30FC\u540D\uFF1A"],
  "\u8DF3\u8FC7\u53EF\u9009\u8D44\u6599": ["\u7565\u904E\u9078\u586B\u8CC7\u6599", "Skip optional profile details", "\u4EFB\u610F\u306E\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u5165\u529B\u3092\u30B9\u30AD\u30C3\u30D7"],
  "\u91CD\u65B0\u52A0\u8F7D\u4E2A\u4EBA\u8D44\u6599": ["\u91CD\u65B0\u8F09\u5165\u500B\u4EBA\u8CC7\u6599", "Reload profile", "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3092\u518D\u8AAD\u307F\u8FBC\u307F"],
  "\u4FEE\u6539\u5BC6\u7801": ["\u4FEE\u6539\u5BC6\u78BC", "Change password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5909\u66F4"],
  "\u6362\u7ED1\u90AE\u7BB1": ["\u8B8A\u66F4\u96FB\u5B50\u90F5\u4EF6", "Change email address", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u5909\u66F4"],
  "\u6B64\u64CD\u4F5C\u53EF\u4F7F\u7528\u6700\u8FD1\u4E94\u5206\u949F\u7684\u7B2C\u4E09\u65B9\u6216\u4F01\u4E1A\u8D26\u53F7\u767B\u5F55\u8BC1\u660E\uFF1B\u63D0\u793A\u8FC7\u671F\u65F6\u8BF7\u9000\u51FA\u540E\u901A\u8FC7\u5DF2\u7ED1\u5B9A\u8D26\u53F7\u91CD\u65B0\u767B\u5F55\uFF0C\u6CA1\u6709\u53EF\u7528\u8D26\u53F7\u65F6\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u3002": ["\u6B64\u64CD\u4F5C\u53EF\u4F7F\u7528\u6700\u8FD1\u4E94\u5206\u9418\u7684\u7B2C\u4E09\u65B9\u6216\u4F01\u696D\u5E33\u865F\u767B\u5165\u8B49\u660E\u3002\u8B49\u660E\u904E\u671F\u6642\uFF0C\u8ACB\u767B\u51FA\u5F8C\u4F7F\u7528\u5DF2\u7D81\u5B9A\u5E33\u865F\u91CD\u65B0\u767B\u5165\u3002\u6C92\u6709\u53EF\u7528\u5E33\u865F\u6642\u8ACB\u806F\u7D61\u7BA1\u7406\u54E1\u3002", "You can use a third-party or enterprise sign-in from the last five minutes. If it expires, sign out and sign in again with the linked account. Contact your administrator if no linked account is available.", "\u76F4\u8FD1 5 \u5206\u4EE5\u5185\u306E\u5916\u90E8\u30A2\u30AB\u30A6\u30F3\u30C8\u307E\u305F\u306F\u4F01\u696D\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u8A8D\u8A3C\u3092\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002\u671F\u9650\u304C\u5207\u308C\u305F\u5834\u5408\u306F\u3001\u30ED\u30B0\u30A2\u30A6\u30C8\u3057\u3066\u9023\u643A\u6E08\u307F\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3067\u518D\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5229\u7528\u3067\u304D\u308B\u30A2\u30AB\u30A6\u30F3\u30C8\u304C\u306A\u3044\u5834\u5408\u306F\u7BA1\u7406\u8005\u306B\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044\u3002"],
  "\u5F53\u524D\u5BC6\u7801": ["\u76EE\u524D\u7684\u5BC6\u78BC", "Current password", "\u73FE\u5728\u306E\u30D1\u30B9\u30EF\u30FC\u30C9"],
  "\u65B0\u90AE\u7BB1": ["\u65B0\u7684\u96FB\u5B50\u90F5\u4EF6", "New email address", "\u65B0\u3057\u3044\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9"],
  "\u786E\u8BA4\u90AE\u4EF6\u5C06\u53D1\u5F80\u65B0\u90AE\u7BB1\uFF0C\u8BF7\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u5B8C\u6210\u9A8C\u8BC1\u3002": ["\u78BA\u8A8D\u90F5\u4EF6\u5C07\u50B3\u9001\u5230\u65B0\u7684\u96FB\u5B50\u90F5\u4EF6\u5730\u5740\uFF0C\u8ACB\u5728\u76EE\u524D\u7684\u700F\u89BD\u5668\u4E2D\u5B8C\u6210\u9A57\u8B49\u3002", "We'll send a confirmation to your new address. Complete verification in this browser.", "\u65B0\u3057\u3044\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u306B\u78BA\u8A8D\u30E1\u30FC\u30EB\u3092\u9001\u4FE1\u3057\u307E\u3059\u3002\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u30FC\u3067\u78BA\u8A8D\u3092\u5B8C\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5B89\u5168\u9A8C\u8BC1\u65B9\u5F0F": ["\u5B89\u5168\u9A57\u8B49\u65B9\u5F0F", "Security verification method", "\u672C\u4EBA\u78BA\u8A8D\u306E\u65B9\u6CD5"],
  "\u6700\u8FD1 5 \u5206\u949F\u5DF2\u5B8C\u6210\u5F3A\u9A8C\u8BC1\u65F6\u53EF\u7559\u7A7A\u3002": ["\u6700\u8FD1 5 \u5206\u9418\u5DF2\u5B8C\u6210\u5F37\u9A57\u8B49\u6642\u53EF\u7559\u7A7A\u3002", "Leave blank if you verified your identity in the last five minutes.", "\u76F4\u8FD1 5 \u5206\u4EE5\u5185\u306B\u672C\u4EBA\u78BA\u8A8D\u3092\u5B8C\u4E86\u3057\u3066\u3044\u308B\u5834\u5408\u306F\u7A7A\u6B04\u306B\u3067\u304D\u307E\u3059\u3002"],
  "\u786E\u8BA4\u4FEE\u6539\u5BC6\u7801": ["\u78BA\u8A8D\u4FEE\u6539\u5BC6\u78BC", "Confirm password change", "\u30D1\u30B9\u30EF\u30FC\u30C9\u5909\u66F4\u3092\u78BA\u8A8D"],
  "\u53D1\u9001\u65B0\u90AE\u7BB1\u786E\u8BA4\u90AE\u4EF6": ["\u50B3\u9001\u65B0\u96FB\u5B50\u90F5\u4EF6\u78BA\u8A8D\u4FE1", "Send confirmation email", "\u78BA\u8A8D\u30E1\u30FC\u30EB\u3092\u9001\u4FE1"],
  "\u767B\u5F55\u65F6\u8D26\u53F7\u5173\u8054": ["\u767B\u5165\u6642\u95DC\u806F\u5E33\u865F", "Link an account at sign-in", "\u30ED\u30B0\u30A4\u30F3\u6642\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u9023\u643A"],
  "\u8BF7\u4F7F\u7528\u5141\u8BB8\u7684\u65B9\u5F0F\u91CD\u65B0\u9A8C\u8BC1\u5DF2\u6709\u8D26\u53F7\uFF0C\u7136\u540E\u786E\u8BA4\u5173\u8054\u3002": ["\u8ACB\u4F7F\u7528\u5141\u8A31\u7684\u65B9\u5F0F\u91CD\u65B0\u9A57\u8B49\u73FE\u6709\u5E33\u865F\uFF0C\u518D\u78BA\u8A8D\u95DC\u806F\u3002", "Verify your existing account with an available method, then confirm the link.", "\u5229\u7528\u53EF\u80FD\u306A\u65B9\u6CD5\u3067\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u78BA\u8A8D\u3057\u3001\u9023\u643A\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5B8C\u6210\u72EC\u7ACB\u8D26\u53F7\u6CE8\u518C": ["\u5B8C\u6210\u7368\u7ACB\u5E33\u865F\u8A3B\u518A", "Finish creating a separate account", "\u5225\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u767B\u9332\u3092\u5B8C\u4E86"],
  "\u9009\u62E9\u8D26\u53F7\u5173\u8054\u65B9\u5F0F": ["\u9078\u64C7\u5E33\u865F\u95DC\u806F\u65B9\u5F0F", "Choose how to link your account", "\u30A2\u30AB\u30A6\u30F3\u30C8\u306E\u9023\u643A\u65B9\u6CD5\u3092\u9078\u629E"],
  "\u672A\u5339\u914D\u5230\u5DF2\u6709\u8D26\u53F7\u3002\u8BF7\u5B8C\u6210\u5F53\u524D\u6CE8\u518C\u9A8C\u8BC1\u540E\u521B\u5EFA\u72EC\u7ACB\u8D26\u53F7\uFF0C\u6216\u53D6\u6D88\u672C\u6B21\u6D41\u7A0B\u3002": ["\u627E\u4E0D\u5230\u76F8\u7B26\u7684\u73FE\u6709\u5E33\u865F\u3002\u8ACB\u5B8C\u6210\u8A3B\u518A\u9A57\u8B49\u5F8C\u5EFA\u7ACB\u7368\u7ACB\u5E33\u865F\uFF0C\u6216\u53D6\u6D88\u9019\u6B21\u64CD\u4F5C\u3002", "No existing account matched. Verify registration to create a separate account, or cancel.", "\u4E00\u81F4\u3059\u308B\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u767B\u9332\u306E\u78BA\u8A8D\u3092\u5B8C\u4E86\u3057\u3066\u5225\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u4F5C\u6210\u3059\u308B\u304B\u3001\u30AD\u30E3\u30F3\u30BB\u30EB\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5916\u90E8\u8EAB\u4EFD\u5DF2\u9A8C\u8BC1\u3002\u521B\u5EFA\u72EC\u7ACB\u8D26\u53F7\uFF0C\u6216\u9A8C\u8BC1\u5DF2\u6709\u8D26\u53F7\u540E\u5C06\u6B64\u8EAB\u4EFD\u5173\u8054\u5230\u539F\u8D26\u53F7\u3002": ["\u5916\u90E8\u8EAB\u5206\u5DF2\u9A57\u8B49\u3002\u53EF\u5EFA\u7ACB\u7368\u7ACB\u5E33\u865F\uFF0C\u6216\u9A57\u8B49\u73FE\u6709\u5E33\u865F\u5F8C\u5C07\u8EAB\u5206\u95DC\u806F\u5230\u539F\u5E33\u865F\u3002", "External identity verified. Create a separate account, or verify an existing account to link it.", "\u5916\u90E8 ID \u3092\u78BA\u8A8D\u3057\u307E\u3057\u305F\u3002\u5225\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u4F5C\u6210\u3059\u308B\u304B\u3001\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u78BA\u8A8D\u3057\u3066\u9023\u643A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u7ED1\u5B9A\u5DF2\u6709\u8D26\u53F7": ["\u7D81\u5B9A\u73FE\u6709\u5E33\u865F", "Link an existing account", "\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3068\u9023\u643A"],
  "\u521B\u5EFA\u72EC\u7ACB\u8D26\u53F7": ["\u5EFA\u7ACB\u7368\u7ACB\u5E33\u865F", "Create a separate account", "\u5225\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u4F5C\u6210"],
  "\u5F53\u524D\u6CE8\u518C\u7B56\u7565\u4EC5\u5141\u8BB8\u4F7F\u7528\u5DF2\u6709\u8D26\u53F7\u3002": ["\u76EE\u524D\u7684\u8A3B\u518A\u539F\u5247\u53EA\u5141\u8A31\u4F7F\u7528\u73FE\u6709\u5E33\u865F\u3002", "Current policy requires an existing account.", "\u73FE\u5728\u306E\u30DD\u30EA\u30B7\u30FC\u3067\u306F\u65E2\u5B58\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u304C\u5FC5\u8981\u3067\u3059\u3002"],
  "\u786E\u8BA4\u5173\u8054\u5DF2\u6709\u8D26\u53F7": ["\u78BA\u8A8D\u95DC\u806F\u73FE\u6709\u5E33\u865F", "Confirm account link", "\u30A2\u30AB\u30A6\u30F3\u30C8\u9023\u643A\u3092\u78BA\u8A8D"],
  "\u5DF2\u9A8C\u8BC1\u8D26\u53F7\uFF1A{name}\u3002\u786E\u8BA4\u540E\u53EF\u4F7F\u7528\u6B64\u8EAB\u4EFD\u6E90\u767B\u5F55\u8BE5\u8D26\u53F7\uFF0C\u539F\u8D44\u6599\u548C\u6743\u9650\u4FDD\u6301\u539F\u6837\u3002": ["\u5DF2\u9A57\u8B49\u5E33\u865F\uFF1A{name}\u3002\u78BA\u8A8D\u5F8C\u5373\u53EF\u4F7F\u7528\u6B64\u8EAB\u5206\u4F86\u6E90\u767B\u5165\u8A72\u5E33\u865F\uFF0C\u4FDD\u7559\u539F\u6709\u8CC7\u6599\u53CA\u6B0A\u9650\u3002", "Verified account: {name}. After confirming, you can sign in to this account through the identity provider. Your profile and permissions stay the same.", "\u78BA\u8A8D\u6E08\u307F\u30A2\u30AB\u30A6\u30F3\u30C8\uFF1A{name}\u3002\u78BA\u5B9A\u5F8C\u306F\u3053\u306E ID \u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u3067\u30ED\u30B0\u30A4\u30F3\u3067\u304D\u307E\u3059\u3002\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3068\u6A29\u9650\u306F\u5F15\u304D\u7D99\u304C\u308C\u307E\u3059\u3002"],
  "\u8BF7\u4F7F\u7528\u6B64\u8EAB\u4EFD\u6E90\u5141\u8BB8\u7684\u65B9\u5F0F\u91CD\u65B0\u9A8C\u8BC1\u8D26\u53F7\u3002": ["\u8ACB\u4F7F\u7528\u6B64\u8EAB\u5206\u4F86\u6E90\u5141\u8A31\u7684\u65B9\u5F0F\u91CD\u65B0\u9A57\u8B49\u5E33\u865F\u3002", "Verify the account again using a method supported by this identity provider.", "\u3053\u306E ID \u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u3067\u5229\u7528\u3067\u304D\u308B\u65B9\u6CD5\u3092\u4F7F\u3044\u3001\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u518D\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u786E\u8BA4\u5173\u8054\u6B64\u8D26\u53F7": ["\u78BA\u8A8D\u95DC\u806F\u6B64\u5E33\u865F", "Link this account", "\u3053\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u9023\u643A"],
  "\u91CD\u65B0\u9A8C\u8BC1\u5176\u4ED6\u8D26\u53F7": ["\u91CD\u65B0\u9A57\u8B49\u5176\u4ED6\u5E33\u865F", "Verify a different account", "\u5225\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u78BA\u8A8D"],
  "\u53D6\u6D88\u672C\u6B21\u5173\u8054": ["\u53D6\u6D88\u9019\u6B21\u95DC\u806F", "Cancel account linking", "\u30A2\u30AB\u30A6\u30F3\u30C8\u9023\u643A\u3092\u30AD\u30E3\u30F3\u30BB\u30EB"],
  "\u6682\u65F6\u65E0\u6CD5\u8FDE\u63A5\u8BA4\u8BC1\u670D\u52A1": ["\u66AB\u6642\u7121\u6CD5\u9023\u7DDA\u81F3\u9A57\u8B49\u670D\u52D9", "Unable to connect to the authentication service.", "\u8A8D\u8A3C\u30B5\u30FC\u30D3\u30B9\u306B\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3002"],
  "\u8BF7\u6C42\u5931\u8D25": ["\u8ACB\u6C42\u5931\u6557", "The request failed. Try again.", "\u30EA\u30AF\u30A8\u30B9\u30C8\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8BA4\u8BC1\u8BF7\u6C42\u5DF2\u5931\u6548\uFF0C\u8BF7\u4ECE\u5E94\u7528\u91CD\u65B0\u53D1\u8D77\u767B\u5F55": ["\u9A57\u8B49\u8ACB\u6C42\u5DF2\u5931\u6548\uFF0C\u8ACB\u5F9E\u61C9\u7528\u7A0B\u5F0F\u91CD\u65B0\u767B\u5165", "The sign-in request expired. Start again from the app.", "\u30ED\u30B0\u30A4\u30F3\u30EA\u30AF\u30A8\u30B9\u30C8\u306E\u6709\u52B9\u671F\u9650\u304C\u5207\u308C\u307E\u3057\u305F\u3002\u30A2\u30D7\u30EA\u304B\u3089\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8BA4\u8BC1\u8BF7\u6C42\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u9875\u9762": ["\u9A57\u8B49\u8ACB\u6C42\u6AA2\u67E5\u5931\u6557\uFF0C\u8ACB\u91CD\u65B0\u8F09\u5165\u9801\u9762", "The sign-in request couldn't be verified. Reload the page.", "\u30ED\u30B0\u30A4\u30F3\u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8D26\u53F7\u6216\u5BC6\u7801\u9519\u8BEF": ["\u5E33\u865F\u6216\u5BC6\u78BC\u932F\u8AA4", "The username or password is incorrect.", "\u30E6\u30FC\u30B6\u30FC\u540D\u307E\u305F\u306F\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093\u3002"],
  "\u8BF7\u5148\u767B\u5F55": ["\u8ACB\u5148\u767B\u5165", "Sign in first.", "\u5148\u306B\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5": ["\u8ACB\u6C42\u904E\u65BC\u983B\u7E41\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66", "Too many attempts. Try again later.", "\u30EA\u30AF\u30A8\u30B9\u30C8\u304C\u591A\u3059\u304E\u307E\u3059\u3002\u6642\u9593\u3092\u304A\u3044\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5E94\u7528\u4E0D\u5B58\u5728": ["\u61C9\u7528\u7A0B\u5F0F\u4E0D\u5B58\u5728", "App not found.", "\u30A2\u30D7\u30EA\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002"],
  "\u5E94\u7528\u6216\u5DE5\u4F5C\u7A7A\u95F4\u5DF2\u505C\u7528": ["\u61C9\u7528\u7A0B\u5F0F\u6216\u5DE5\u4F5C\u7A7A\u9593\u5DF2\u505C\u7528", "This app or workspace is disabled.", "\u3053\u306E\u30A2\u30D7\u30EA\u307E\u305F\u306F\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u306F\u7121\u52B9\u3067\u3059\u3002"],
  "\u8BF7\u8F93\u5165\u6709\u6548\u90AE\u7BB1": ["\u8ACB\u8F38\u5165\u6709\u6548\u7684\u96FB\u5B50\u90F5\u4EF6\u5730\u5740", "Enter a valid email address.", "\u6709\u52B9\u306A\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u9A8C\u8BC1\u7801\u65E0\u6548\u6216\u5DF2\u8FC7\u671F": ["\u9A57\u8B49\u78BC\u7121\u6548\u6216\u5DF2\u904E\u671F", "The verification code is invalid or expired.", "\u78BA\u8A8D\u30B3\u30FC\u30C9\u304C\u7121\u52B9\u304B\u3001\u6709\u52B9\u671F\u9650\u5207\u308C\u3067\u3059\u3002"],
  "\u5982\u679C\u8BE5\u90AE\u7BB1\u53EF\u4EE5\u767B\u5F55\uFF0C\u9A8C\u8BC1\u7801\u5C06\u53D1\u9001\u81F3\u8BE5\u90AE\u7BB1\u3002": ["\u5982\u679C\u9019\u500B\u96FB\u5B50\u90F5\u4EF6\u5730\u5740\u53EF\u4EE5\u767B\u5165\uFF0C\u9A57\u8B49\u78BC\u5C07\u50B3\u9001\u5230\u9019\u500B\u5730\u5740\u3002", "If this email address can sign in, we'll send it a verification code.", "\u3053\u306E\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3067\u30ED\u30B0\u30A4\u30F3\u3067\u304D\u308B\u5834\u5408\u3001\u78BA\u8A8D\u30B3\u30FC\u30C9\u3092\u9001\u4FE1\u3057\u307E\u3059\u3002"],
  "\u5982\u679C\u8D26\u53F7\u5B58\u5728\u4E14\u53EF\u7528\uFF0C\u6211\u4EEC\u5DF2\u5C1D\u8BD5\u53D1\u9001\u90AE\u4EF6\uFF0C\u8BF7\u67E5\u6536\u3002": ["\u5982\u679C\u5E33\u865F\u5B58\u5728\u4E14\u53EF\u7528\uFF0C\u6211\u5011\u5DF2\u5617\u8A66\u50B3\u9001\u90F5\u4EF6\uFF0C\u8ACB\u67E5\u6536\u3002", "If the account exists and is active, check your inbox for an email.", "\u30A2\u30AB\u30A6\u30F3\u30C8\u304C\u5B58\u5728\u3057\u6709\u52B9\u306A\u5834\u5408\u306F\u3001\u53D7\u4FE1\u30C8\u30EC\u30A4\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5BC6\u7801\u9A8C\u8BC1\u901A\u8FC7\uFF0C\u8BF7\u5B8C\u6210\u591A\u56E0\u7D20\u9A8C\u8BC1\u3002": ["\u5BC6\u78BC\u9A57\u8B49\u6210\u529F\uFF0C\u8ACB\u5B8C\u6210\u591A\u91CD\u8981\u7D20\u9A57\u8B49\u3002", "Password verified. Complete multi-factor authentication.", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u78BA\u8A8D\u3057\u307E\u3057\u305F\u3002\u591A\u8981\u7D20\u8A8D\u8A3C\u3092\u5B8C\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u8BF7\u4FEE\u6539\u5BC6\u7801\u540E\u7EE7\u7EED\u767B\u5F55\u3002": ["\u8ACB\u4FEE\u6539\u5BC6\u78BC\u5F8C\u7E7C\u7E8C\u767B\u5165\u3002", "Change your password to continue signing in.", "\u30ED\u30B0\u30A4\u30F3\u3092\u7D9A\u3051\u308B\u306B\u306F\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5BC6\u7801\u5DF2\u91CD\u7F6E\uFF0C\u6240\u6709\u65E7\u4F1A\u8BDD\u5DF2\u9000\u51FA\uFF0C\u8BF7\u901A\u8FC7\u5DF2\u6709\u767B\u5F55\u65B9\u5F0F\u91CD\u65B0\u767B\u5F55\u3002": ["\u5BC6\u78BC\u5DF2\u91CD\u8A2D\uFF0C\u6240\u6709\u820A\u5DE5\u4F5C\u968E\u6BB5\u5DF2\u767B\u51FA\uFF0C\u8ACB\u4F7F\u7528\u73FE\u6709\u65B9\u5F0F\u91CD\u65B0\u767B\u5165\u3002", "Password reset. Previous sessions are signed out. Sign in again with an existing method.", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u8A2D\u5B9A\u3057\u307E\u3057\u305F\u3002\u4EE5\u524D\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u30ED\u30B0\u30A2\u30A6\u30C8\u3057\u307E\u3057\u305F\u3002\u65E2\u5B58\u306E\u65B9\u6CD5\u3067\u518D\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002"],
  "\u5F53\u524D\u6D41\u7A0B\u65E0\u6CD5\u4F7F\u7528\u90AE\u7BB1\u9A8C\u8BC1\u7801\u767B\u5F55": ["\u76EE\u524D\u7684\u6D41\u7A0B\u7121\u6CD5\u4F7F\u7528\u96FB\u5B50\u90F5\u4EF6\u9A57\u8B49\u78BC\u767B\u5165", "Email code sign-in is unavailable in this flow.", "\u3053\u306E\u30D5\u30ED\u30FC\u3067\u306F\u30E1\u30FC\u30EB\u78BA\u8A8D\u30B3\u30FC\u30C9\u306B\u3088\u308B\u30ED\u30B0\u30A4\u30F3\u3092\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093\u3002"],
  "\u6B64\u5E94\u7528\u5C1A\u672A\u5F00\u653E\u90AE\u7BB1\u9A8C\u8BC1\u7801\u767B\u5F55": ["\u6B64\u61C9\u7528\u7A0B\u5F0F\u5C1A\u672A\u958B\u653E\u96FB\u5B50\u90F5\u4EF6\u9A57\u8B49\u78BC\u767B\u5165", "This app doesn't allow email code sign-in.", "\u3053\u306E\u30A2\u30D7\u30EA\u3067\u306F\u30E1\u30FC\u30EB\u78BA\u8A8D\u30B3\u30FC\u30C9\u306B\u3088\u308B\u30ED\u30B0\u30A4\u30F3\u3092\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093\u3002"],
  "\u663E\u793A\u5BC6\u7801": ["\u986F\u793A\u5BC6\u78BC", "Show password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u8868\u793A"],
  "\u9690\u85CF\u5BC6\u7801": ["\u96B1\u85CF\u5BC6\u78BC", "Hide password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u96A0\u3059"],
  "\u5176\u4ED6\u767B\u5F55\u65B9\u5F0F": ["\u5176\u4ED6\u767B\u5165\u65B9\u5F0F", "Or continue with", "\u305D\u306E\u4ED6\u306E\u30ED\u30B0\u30A4\u30F3\u65B9\u6CD5"],
  "\u8BF7\u8F93\u5165{label}": ["\u8ACB\u8F38\u5165{label}", "Enter {label}", "{label}\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u59D3\u540D": ["\u8ACB\u8F38\u5165\u59D3\u540D", "Enter your full name", "\u6C0F\u540D\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u7528\u6237\u540D": ["\u8ACB\u8F38\u5165\u4F7F\u7528\u8005\u540D\u7A31", "Enter your username", "\u30E6\u30FC\u30B6\u30FC\u540D\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u90AE\u7BB1": ["\u8ACB\u8F38\u5165\u96FB\u5B50\u90F5\u4EF6", "Enter your email address", "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u5BC6\u7801": ["\u8ACB\u8F38\u5165\u5BC6\u78BC", "Enter your password", "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u65B0\u5BC6\u7801": ["\u8ACB\u8F38\u5165\u65B0\u5BC6\u78BC", "Enter a new password", "\u65B0\u3057\u3044\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5165\u529B"],
  "\u8BF7\u518D\u6B21\u8F93\u5165\u65B0\u5BC6\u7801": ["\u8ACB\u518D\u6B21\u8F38\u5165\u65B0\u5BC6\u78BC", "Confirm your new password", "\u65B0\u3057\u3044\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u624B\u673A\u53F7": ["\u8ACB\u8F38\u5165\u624B\u6A5F\u865F\u78BC", "Enter your phone number", "\u96FB\u8A71\u756A\u53F7\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165 6 \u4F4D\u9A8C\u8BC1\u7801": ["\u8ACB\u8F38\u5165 6 \u4F4D\u6578\u9A57\u8B49\u78BC", "Enter 6-digit code", "6 \u6841\u306E\u78BA\u8A8D\u30B3\u30FC\u30C9\u3092\u5165\u529B"],
  "\u8BF7\u8F93\u5165\u4F01\u4E1A\u90AE\u7BB1": ["\u8ACB\u8F38\u5165\u4F01\u696D\u96FB\u5B50\u90F5\u4EF6", "Enter your work email", "\u8077\u5834\u306E\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u3092\u5165\u529B"]
};

// ../../src/HostedLocale.tsx
import { jsx as jsx27, jsxs as jsxs18 } from "react/jsx-runtime";
var LocaleContext = createContext6("zh-CN");
function hostedText(locale) {
  return (message, values) => {
    const index = locale === "zh-TW" ? 0 : locale === "en" ? 1 : 2;
    const translated = locale === "zh-CN" ? message : hostedMessages[message]?.[index] ?? message;
    return values ? translated.replace(/\{([a-zA-Z]+)\}/g, (key, name) => String(values[name] ?? key)) : translated;
  };
}
function useHostedLocale() {
  return useContext5(LocaleContext);
}
function useHostedText() {
  return hostedText(useHostedLocale());
}

// ../../src/ExperienceFields.tsx
import { Fragment as Fragment9, jsx as jsx28, jsxs as jsxs19 } from "react/jsx-runtime";
function ExperienceFields({
  fields,
  values,
  setValue,
  disabled = false,
  registration = false
}) {
  const locale = useHostedLocale();
  return /* @__PURE__ */ jsx28(Fragment9, { children: fields.map((field) => /* @__PURE__ */ jsx28(
    FieldValueInput,
    {
      field: {
        ...field,
        required: !!(registration ? field.registration_required : field.login_required),
        sensitive: false,
        description: ""
      },
      value: values[field.key] ?? fieldText(field.default_value, field.data_type),
      disabled,
      label: fieldLabel(field, locale),
      showKey: false,
      onChange: (value) => setValue(field.key, value)
    },
    field.key
  )) });
}
function AgreementChoices({
  terms,
  accepted,
  setAccepted,
  disabled = false
}) {
  const locale = useHostedLocale();
  const t = useHostedText();
  const [reading, setReading] = useState23(null);
  const readerButton = useRef21(null);
  const openText = reading && agreementText(reading, locale);
  const inPreview = readerButton.current?.ownerDocument !== document;
  return /* @__PURE__ */ jsxs19("div", { className: "hosted-agreements", children: [
    terms.map((term) => {
      const value = agreementText(term, locale);
      return /* @__PURE__ */ jsxs19("div", { className: "hosted-agreement-row", children: [
        /* @__PURE__ */ jsxs19("label", { children: [
          /* @__PURE__ */ jsx28(
            Checkbox,
            {
              checked: accepted.includes(term.id),
              required: term.required,
              disabled,
              onChange: (event) => setAccepted(event.target.checked ? [...accepted, term.id] : accepted.filter((id) => id !== term.id))
            }
          ),
          /* @__PURE__ */ jsxs19("span", { children: [
            t("\u6211\u5DF2\u9605\u8BFB\u5E76\u540C\u610F\u300A{title}\u300B", { title: value.title }),
            term.required ? t("\uFF08\u5FC5\u9009\uFF09") : t("\uFF08\u53EF\u9009\uFF09")
          ] })
        ] }),
        value.content ? /* @__PURE__ */ jsx28(
          Button,
          {
            type: "button",
            density: "compact",
            variant: "text",
            "aria-label": t("\u67E5\u770B\u534F\u8BAE {title}", { title: value.title }),
            onClick: (event) => {
              readerButton.current = event.currentTarget;
              setReading(term);
            },
            children: t("\u67E5\u770B\u6B63\u6587")
          }
        ) : /* @__PURE__ */ jsx28("a", { href: value.url, target: "_blank", rel: "noreferrer", children: value.title })
      ] }, term.id);
    }),
    openText && (inPreview ? /* @__PURE__ */ jsxs19("section", { lang: locale, "aria-label": openText.title, children: [
      /* @__PURE__ */ jsx28("h3", { children: openText.title }),
      /* @__PURE__ */ jsx28(AgreementText, { value: openText, linkLabel: t("\u6253\u5F00\u534F\u8BAE\u539F\u6587") }),
      /* @__PURE__ */ jsx28(Button, { type: "button", onClick: () => {
        setReading(null);
        readerButton.current?.focus();
      }, children: t("\u5173\u95ED") })
    ] }) : /* @__PURE__ */ jsxs19(Modal, { title: openText.title, close: () => setReading(null), returnFocusTo: () => readerButton.current, children: [
      /* @__PURE__ */ jsx28("div", { className: "dialog-body", lang: locale, children: /* @__PURE__ */ jsx28(AgreementText, { value: openText, linkLabel: t("\u6253\u5F00\u534F\u8BAE\u539F\u6587") }) }),
      /* @__PURE__ */ jsx28("div", { className: "dialog-actions", children: /* @__PURE__ */ jsx28(Button, { type: "button", onClick: () => setReading(null), children: t("\u5173\u95ED") }) })
    ] }))
  ] });
}

// src/index.tsx
import { Fragment as Fragment10, jsx as jsx29, jsxs as jsxs20 } from "react/jsx-runtime";
var titles = { login: "\u767B\u5F55\u8D26\u6237", mfa: "\u9A8C\u8BC1\u8EAB\u4EFD", password_renewal: "\u66F4\u65B0\u5BC6\u7801", account_link: "\u786E\u8BA4\u8D26\u6237\u5173\u8054", agreements: "\u9605\u8BFB\u5E76\u540C\u610F\u534F\u8BAE", profile: "\u5B8C\u5584\u8D26\u6237\u8D44\u6599", consent: "\u6388\u6743\u6B64\u5E94\u7528", complete: "\u6B63\u5728\u9A8C\u8BC1\u767B\u5F55\u7ED3\u679C", cancelled: "\u5DF2\u53D6\u6D88\u767B\u5F55" };
var labels = { "password.login": "\u4F7F\u7528\u5BC6\u7801\u767B\u5F55", "register.email": "\u521B\u5EFA\u8D26\u6237", "email.otp.request": "\u53D1\u9001\u90AE\u7BB1\u9A8C\u8BC1\u7801", "email.otp.verify": "\u9A8C\u8BC1\u90AE\u7BB1\u9A8C\u8BC1\u7801", "email.request": "\u53D1\u9001\u9A8C\u8BC1\u90AE\u4EF6", "email.consume": "\u4F7F\u7528\u90AE\u4EF6\u94FE\u63A5", "sms.request": "\u53D1\u9001\u77ED\u4FE1\u9A8C\u8BC1\u7801", "sms.login": "\u4F7F\u7528\u77ED\u4FE1\u767B\u5F55", "sms.register": "\u901A\u8FC7\u624B\u673A\u6CE8\u518C", "sms.password.reset": "\u91CD\u7F6E\u5BC6\u7801", "mfa.enroll": "\u8BBE\u7F6E\u9A8C\u8BC1\u5668", "mfa.verify": "\u9A8C\u8BC1", "password.renew": "\u66F4\u65B0\u5BC6\u7801", "profile.update": "\u4FDD\u5B58\u8D44\u6599", "profile.skip": "\u7A0D\u540E\u5B8C\u5584", "agreements.accept": "\u540C\u610F\u5E76\u7EE7\u7EED", "identity.choose": "\u786E\u8BA4\u5173\u8054", "consent.approve": "\u540C\u610F\u5E76\u7EE7\u7EED" };
var fallback = {
  "password.login": [{ name: "identifier", label: "\u7528\u6237\u540D\u3001\u90AE\u7BB1\u6216\u624B\u673A\u53F7", required: true }, { name: "password", label: "\u5BC6\u7801", type: "password", required: true }],
  "register.email": [{ name: "name", label: "\u59D3\u540D", required: true }, { name: "username", label: "\u7528\u6237\u540D", required: true }, { name: "email", label: "\u90AE\u7BB1", type: "email", required: true }, { name: "password", label: "\u5BC6\u7801", type: "password", required: true }],
  "email.otp.request": [{ name: "email", label: "\u90AE\u7BB1", type: "email", required: true }],
  "email.otp.verify": [{ name: "verification_code", label: "\u90AE\u7BB1\u9A8C\u8BC1\u7801", required: true }],
  "email.request": [{ name: "email", label: "\u90AE\u7BB1", type: "email", required: true }, { name: "purpose", label: "\u7528\u9014", type: "select", options: [{ value: "reset", label: "\u627E\u56DE\u5BC6\u7801" }, { value: "verify", label: "\u9A8C\u8BC1\u90AE\u7BB1" }] }],
  "email.consume": [{ name: "purpose", label: "\u90AE\u4EF6\u7528\u9014", type: "select", options: [{ value: "reset", label: "\u627E\u56DE\u5BC6\u7801" }, { value: "verify", label: "\u9A8C\u8BC1\u90AE\u7BB1" }] }, { name: "link", label: "\u7C98\u8D34\u90AE\u4EF6\u4E2D\u7684\u5B8C\u6574\u9A8C\u8BC1\u6216\u627E\u56DE\u94FE\u63A5", required: true }, { name: "password", label: "\u65B0\u5BC6\u7801\uFF08\u627E\u56DE\u5BC6\u7801\u65F6\u586B\u5199\uFF09", type: "password" }],
  "sms.request": [{ name: "phone", label: "\u624B\u673A\u53F7\uFF08\u542B\u56FD\u5BB6\u7801\uFF09", type: "tel", required: true }, { name: "purpose", label: "\u7528\u9014", type: "select", options: [{ value: "login", label: "\u767B\u5F55" }, { value: "register", label: "\u6CE8\u518C" }, { value: "reset", label: "\u627E\u56DE\u5BC6\u7801" }] }],
  "sms.login": [{ name: "verification_code", label: "\u77ED\u4FE1\u9A8C\u8BC1\u7801", required: true }],
  "sms.register": [{ name: "name", label: "\u59D3\u540D", required: true }, { name: "verification_code", label: "\u77ED\u4FE1\u9A8C\u8BC1\u7801", required: true }],
  "sms.password.reset": [{ name: "verification_code", label: "\u77ED\u4FE1\u9A8C\u8BC1\u7801", required: true }, { name: "new_password", label: "\u65B0\u5BC6\u7801", type: "password", required: true }, { name: "mfa_code", label: "\u9A8C\u8BC1\u5668\u6216\u6062\u590D\u7801" }],
  "mfa.verify": [{ name: "code", label: "\u9A8C\u8BC1\u5668\u6216\u6062\u590D\u7801", required: true }, { name: "method", label: "\u9A8C\u8BC1\u65B9\u5F0F", type: "select", options: [{ value: "totp", label: "\u9A8C\u8BC1\u5668" }, { value: "recovery", label: "\u6062\u590D\u7801" }] }],
  "password.renew": [{ name: "new_password", label: "\u65B0\u5BC6\u7801", type: "password", required: true }, { name: "confirmation", label: "\u518D\u6B21\u8F93\u5165\u65B0\u5BC6\u7801", type: "password", required: true }]
};
function requestId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  const value = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}
function AuthPanel({ client, title = "AntAuth", onAuthenticated }) {
  const [state, setState] = useState24({ status: "signed_out", busy: false });
  const [action, setAction] = useState24("");
  const [values, setValues] = useState24({});
  const [accepted, setAccepted] = useState24([]);
  const [notice, setNotice] = useState24("");
  const [recoveryConfirmed, setRecoveryConfirmed] = useState24(false);
  const otp = useRef22(requestId());
  const otpInput = useRef22({});
  const heading = useRef22(null);
  const previous = useRef22("");
  useEffect19(() => {
    let live = true;
    void client.getState().then((value) => live && setState(value));
    const unsubscribe = client.subscribe(setState);
    return () => {
      live = false;
      unsubscribe();
    };
  }, [client]);
  const step = state.step;
  const data = step?.data || {};
  const context = data.context || {};
  const descriptions = data.actions || {};
  const pending = context.account_link_pending;
  const available = (step?.allowed_actions || []).filter((value) => Object.hasOwn(labels, value) && !["profile.skip", "identity.choose"].includes(value) && (!pending || pending.decision === "authenticate" && !pending.can_confirm) && !(value === "password.login" && pending && !pending.methods?.includes("password")));
  const selected = available.includes(action) ? action : available[0] || "";
  const fields = fallback[selected] || descriptions[selected]?.fields || [];
  const settingPassword = ["register.email", "password.renew", "sms.password.reset"].includes(selected) || selected === "email.consume" && (values.purpose || "reset") === "reset";
  const profile = data.profile || {};
  const profileFields = Array.isArray(profile.fields) ? profile.fields : [];
  const position = context.agreement_position || (selected === "register.email" || selected === "sms.register" ? "register" : "login");
  const agreements = (context.branding?.terms || []).filter((term) => term.positions?.includes(position));
  const publicFields = (context.public_fields || []).filter((field) => field.registration);
  const result = data.result || {};
  useEffect19(() => {
    const key = step?.id + ":" + step?.type;
    if (previous.current !== key) {
      previous.current = key;
      setValues({});
      setAccepted([]);
      setNotice("");
      heading.current?.focus();
    }
  }, [step?.id, step?.type]);
  useEffect19(() => {
    if (state.status === "authenticated" && state.session) onAuthenticated?.(state.session);
  }, [state.session?.handle, state.status]);
  useEffect19(() => {
    if (result.secret && available.includes("mfa.verify")) setAction("mfa.verify");
    if (result.challenge_id && selected === "sms.request" && available.includes("sms.login")) setAction("sms.login");
    if ((result.request_id || result.status) && selected === "email.otp.request" && available.includes("email.otp.verify")) setAction("email.otp.verify");
    if (Array.isArray(result.recovery_codes)) setRecoveryConfirmed(false);
  }, [step?.revision]);
  async function perform(operation) {
    setNotice("");
    try {
      await operation();
    } catch {
      setNotice("\u64CD\u4F5C\u672A\u5B8C\u6210\uFF0C\u8BF7\u6838\u5BF9\u9875\u9762\u63D0\u793A\u540E\u91CD\u8BD5\u3002");
    }
  }
  async function submit(event) {
    event.preventDefault();
    const input = {};
    const internal = /* @__PURE__ */ new Set(["request_id", "issued_at", "challenge_id", "choice_id", "directory_version", "custom_data", "accepted_terms", "terms_revision", "agreement_locale", "position", "approve", "credential", "registration_captcha_challenge_id", "registration_captcha_token"]);
    for (const field of fields) {
      if (internal.has(field.name) || field.type === "array" || field.type === "object") continue;
      const value = values[field.name] ?? (typeof field.options?.[0] === "string" ? field.options[0] : field.options?.[0]?.value) ?? "";
      if (value || field.required) input[field.name] = field.type === "integer" || field.type === "number" ? Number(value) : field.type === "boolean" ? value === "true" : value;
    }
    const result2 = data.result || {};
    if (["email.otp.request", "email.otp.verify", "email.otp.cancel", "sms.request"].includes(selected)) input.request_id = otp.current;
    if (selected === "sms.request") input.issued_at = (/* @__PURE__ */ new Date()).toISOString();
    if (selected === "sms.request" || selected === "email.otp.request") otpInput.current = { ...input };
    if (selected.startsWith("sms.") && selected !== "sms.request" && typeof result2.challenge_id === "string") input.challenge_id = result2.challenge_id;
    if (selected.startsWith("mfa.")) input.challenge_id = context.mfa_pending?.challenge_id || context.mfa_pending?.id || result2.challenge_id || "";
    if (selected === "consent.approve") input.approve = true;
    if (selected === "profile.update") {
      input.directory_version = profile.directory_version;
      if (profile.builtin_profile?.name?.editable) input.name = values.profile_name ?? profile.name ?? "";
      if (profile.builtin_profile?.description?.editable) input.description = values.profile_description ?? profile.description ?? "";
      input.custom_data = Object.fromEntries(profileFields.map((field) => [field.key, fieldValue(values["custom_" + field.key] ?? fieldText(profile.custom_data?.[field.key] ?? field.default_value, field.data_type), field.data_type)]));
    }
    if (["register.email", "sms.register"].includes(selected)) input.custom_data = Object.fromEntries(publicFields.map((field) => [field.key, fieldValue(values[field.key] ?? fieldText(field.default_value, field.data_type), field.data_type)]));
    if (selected === "agreements.accept" || ["register.email", "sms.register"].includes(selected) && agreements.length) {
      if (agreements.some((term) => term.required && !accepted.includes(term.id))) {
        setNotice("\u8BF7\u9605\u8BFB\u5E76\u540C\u610F\u5FC5\u9009\u534F\u8BAE\u3002");
        return;
      }
      input.accepted_terms = accepted;
      input.terms_revision = context.branding?.terms_revision || 0;
      input.agreement_locale = "zh-CN";
      if (selected === "agreements.accept") input.position = position;
    }
    if (selected === "password.renew" && input.new_password !== input.confirmation) {
      setNotice("\u4E24\u6B21\u5BC6\u7801\u8F93\u5165\u4E0D\u4E00\u81F4\u3002");
      return;
    }
    if (selected === "password.renew") delete input.confirmation;
    if (!selected.endsWith(".request") && selected !== "profile.update") setValues({});
    await perform(() => client.act(selected, input));
  }
  const sources = Array.isArray(context.social_sources) ? context.social_sources : [];
  return /* @__PURE__ */ jsx29(BrandSurface, { className: "antauth-surface", theme: context.branding?.theme || "system", accent: context.branding?.accent || "blue", children: /* @__PURE__ */ jsxs20("section", { className: "antauth-panel", "aria-label": "\u8D26\u6237\u8BA4\u8BC1", onClickCapture: (event) => {
    const anchor = event.target.closest("a[href]");
    if (!anchor) return;
    event.preventDefault();
    const term = agreements.find((term2) => term2.url === anchor.href || term2.translations?.["zh-CN"]?.url === anchor.href);
    if (term && client.openAgreement) void perform(() => client.openAgreement(term.id));
    else setNotice("\u8BF7\u4F7F\u7528\u534F\u8BAE\u6B63\u6587\u9605\u8BFB\u6761\u6B3E\uFF1B\u6B64\u94FE\u63A5\u672A\u914D\u7F6E\u4E3A\u5F53\u524D\u534F\u8BAE\u539F\u6587\u3002");
  }, children: [
    /* @__PURE__ */ jsxs20("header", { children: [
      /* @__PURE__ */ jsx29("span", { className: "antauth-brand", children: context.branding?.brand_name || title }),
      /* @__PURE__ */ jsx29("h1", { ref: heading, tabIndex: -1, children: state.status === "authenticated" ? "\u5DF2\u767B\u5F55" : titles[step?.type || ""] || "\u6B22\u8FCE\u56DE\u6765" }),
      /* @__PURE__ */ jsx29("p", { children: context.branding?.description || "\u5B89\u5168\u8FDE\u63A5\u4F60\u7684\u4E1A\u52A1\u8D26\u6237" })
    ] }),
    (state.error || notice) && /* @__PURE__ */ jsx29("p", { className: "antauth-error", role: "alert", children: state.error?.message || notice }),
    state.status === "signed_out" ? /* @__PURE__ */ jsxs20("div", { className: "antauth-stack", children: [
      /* @__PURE__ */ jsx29(Button, { type: "button", variant: "primary", disabled: state.busy, onClick: () => void perform(() => client.start("native")), children: "\u767B\u5F55\u6216\u521B\u5EFA\u8D26\u6237" }),
      /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.start("browser")), children: "\u4F7F\u7528\u7CFB\u7EDF\u6D4F\u89C8\u5668\u767B\u5F55" }),
      /* @__PURE__ */ jsx29(Button, { type: "button", variant: "text", disabled: state.busy, onClick: () => void perform(() => client.restore()), children: "\u6062\u590D\u6B64\u8BBE\u5907\u767B\u5F55" })
    ] }) : state.status === "authenticated" ? /* @__PURE__ */ jsxs20("div", { className: "antauth-stack", children: [
      /* @__PURE__ */ jsxs20("p", { children: [
        "\u5DF2\u9A8C\u8BC1\u7684\u7528\u6237 ID ",
        /* @__PURE__ */ jsx29("strong", { children: state.session?.sub })
      ] }),
      /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.getUserInfo()), children: "\u8BFB\u53D6\u8D44\u6599" }),
      /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.refresh()), children: "\u5237\u65B0\u767B\u5F55" }),
      /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(async () => {
        const result2 = await client.revokeSession();
        if (!result2.serverRevoked) setNotice("\u5DF2\u6E05\u9664\u6B64\u8BBE\u5907\u767B\u5F55\uFF0C\u670D\u52A1\u7AEF\u64A4\u9500\u5C1A\u672A\u786E\u8BA4\u3002\u53EF\u5728\u63A7\u5236\u53F0\u64A4\u9500\u957F\u671F\u6388\u6743\u3002");
      }), children: "\u64A4\u9500\u6B64\u8BBE\u5907\u767B\u5F55" }),
      /* @__PURE__ */ jsx29(Button, { type: "button", variant: "text", disabled: state.busy, onClick: () => void perform(() => client.signOut()), children: "\u9000\u51FA\u7CFB\u7EDF\u6D4F\u89C8\u5668\u4F1A\u8BDD" })
    ] }) : /* @__PURE__ */ jsxs20("div", { className: "antauth-stack", children: [
      pending && /* @__PURE__ */ jsxs20("section", { "aria-label": "\u767B\u5F55\u65F6\u8D26\u6237\u5173\u8054", className: "antauth-stack", children: [
        /* @__PURE__ */ jsx29(IdentitySourceLabel, { name: pending.source_name, logoUrl: pending.logo_url }),
        pending.decision === "choice" ? /* @__PURE__ */ jsxs20(Fragment10, { children: [
          /* @__PURE__ */ jsx29("p", { children: pending.can_bind === false ? "\u8BF7\u521B\u5EFA\u72EC\u7ACB\u8D26\u6237\uFF0C\u6216\u53D6\u6D88\u672C\u6B21\u5173\u8054\u3002" : "\u5916\u90E8\u8EAB\u4EFD\u5DF2\u9A8C\u8BC1\u3002\u8BF7\u9009\u62E9\u521B\u5EFA\u72EC\u7ACB\u8D26\u6237\uFF0C\u6216\u91CD\u65B0\u9A8C\u8BC1\u5DF2\u6709\u8D26\u6237\u540E\u5173\u8054\u3002" }),
          pending.can_bind !== false && /* @__PURE__ */ jsx29(Button, { type: "button", variant: "primary", disabled: state.busy, onClick: () => void perform(() => client.act("identity.choose", { action: "existing" })), children: "\u5173\u8054\u5DF2\u6709\u8D26\u6237" }),
          pending.can_create && /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.act("identity.choose", { action: "create" })), children: "\u521B\u5EFA\u72EC\u7ACB\u8D26\u6237" })
        ] }) : /* @__PURE__ */ jsxs20(Fragment10, { children: [
          /* @__PURE__ */ jsx29("p", { children: pending.can_confirm ? `\u5DF2\u9A8C\u8BC1\u8D26\u6237\uFF1A${pending.account_name || "\u5F53\u524D\u8D26\u6237"}\u3002\u786E\u8BA4\u540E\uFF0C\u53EF\u4F7F\u7528\u6B64\u5916\u90E8\u8EAB\u4EFD\u767B\u5F55\u8BE5\u8D26\u6237\u3002` : "\u8BF7\u4F7F\u7528\u5141\u8BB8\u7684\u767B\u5F55\u65B9\u5F0F\u91CD\u65B0\u9A8C\u8BC1\u5DF2\u6709\u8D26\u6237\uFF0C\u7136\u540E\u786E\u8BA4\u5173\u8054\u3002" }),
          /* @__PURE__ */ jsx29(Button, { type: "button", variant: "primary", disabled: state.busy || !pending.can_confirm, onClick: () => void perform(() => client.act("identity.choose", { action: "confirm" })), children: "\u786E\u8BA4\u5173\u8054\u6B64\u8D26\u6237" }),
          /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.act("identity.choose", { action: "existing" })), children: "\u91CD\u65B0\u9A8C\u8BC1\u5176\u4ED6\u8D26\u6237" })
        ] }),
        /* @__PURE__ */ jsx29(Button, { type: "button", variant: "text", disabled: state.busy, onClick: () => void perform(() => client.act("identity.choose", { action: "cancel" })), children: "\u53D6\u6D88\u672C\u6B21\u5173\u8054" })
      ] }),
      available.length > 1 && /* @__PURE__ */ jsx29(Field, { label: step?.type === "login" ? "\u9009\u62E9\u767B\u5F55\u65B9\u5F0F" : "\u9009\u62E9\u64CD\u4F5C", children: /* @__PURE__ */ jsx29(Select, { value: selected, disabled: state.busy, onChange: (event) => {
        setAction(event.target.value);
        setValues({});
        setAccepted([]);
      }, children: available.map((value) => /* @__PURE__ */ jsx29("option", { value, children: labels[value] || descriptions[value]?.label || "\u7EE7\u7EED" }, value)) }) }),
      result.message && /* @__PURE__ */ jsx29("p", { role: "status", children: String(result.message) }),
      result.status === "unknown" && /* @__PURE__ */ jsx29("p", { role: "status", children: "\u9A8C\u8BC1\u7801\u53D1\u9001\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\u3002\u8BF7\u52FF\u91CD\u590D\u53D1\u9001\uFF1B\u53EF\u4EE5\u53D6\u6D88\u672C\u6B21\u9A8C\u8BC1\u7801\u540E\u91CD\u65B0\u5F00\u59CB\u3002" }),
      (step?.allowed_actions.includes("sms.cancel") || step?.allowed_actions.includes("email.otp.cancel")) && Object.keys(otpInput.current).length > 0 && /* @__PURE__ */ jsx29(Button, { type: "button", variant: "text", disabled: state.busy, onClick: () => void perform(async () => {
        const action2 = otpInput.current.phone ? "sms.cancel" : "email.otp.cancel";
        await client.act(action2, otpInput.current);
        otpInput.current = {};
        otp.current = requestId();
      }), children: "\u53D6\u6D88\u672C\u6B21\u9A8C\u8BC1\u7801" }),
      result.secret && /* @__PURE__ */ jsxs20(Field, { label: "\u6DFB\u52A0\u5230\u9A8C\u8BC1\u5668", children: [
        /* @__PURE__ */ jsx29("p", { children: "\u626B\u63CF\u4E8C\u7EF4\u7801\uFF0C\u6216\u5728\u9A8C\u8BC1\u5668\u4E2D\u624B\u52A8\u8F93\u5165\u8BBE\u7F6E\u5BC6\u94A5\u3002" }),
        typeof result.qr_svg === "string" && /* @__PURE__ */ jsx29("img", { alt: "\u9A8C\u8BC1\u5668\u8BBE\u7F6E\u4E8C\u7EF4\u7801", width: 200, height: 200, src: "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(result.qr_svg))) }),
        /* @__PURE__ */ jsx29("code", { children: String(result.secret) })
      ] }),
      Array.isArray(result.recovery_codes) && !recoveryConfirmed && /* @__PURE__ */ jsx29(Field, { label: "\u8BF7\u79BB\u7EBF\u4FDD\u5B58\u6062\u590D\u7801", children: /* @__PURE__ */ jsxs20("div", { children: [
        result.recovery_codes.map((value) => /* @__PURE__ */ jsx29("p", { children: /* @__PURE__ */ jsx29("code", { children: value }) }, value)),
        /* @__PURE__ */ jsxs20("label", { children: [
          /* @__PURE__ */ jsx29(Checkbox, { checked: recoveryConfirmed, onChange: (event) => setRecoveryConfirmed(event.target.checked) }),
          " \u6211\u5DF2\u79BB\u7EBF\u4FDD\u5B58\u6062\u590D\u7801"
        ] })
      ] }) }),
      selected && /* @__PURE__ */ jsxs20("form", { onSubmit: (event) => void submit(event), className: "antauth-stack", autoComplete: "off", children: [
        settingPassword && /* @__PURE__ */ jsxs20("div", { className: "antauth-password-help", children: [
          /* @__PURE__ */ jsxs20("p", { children: [
            "\u65B0\u5BC6\u7801\u81F3\u5C11 ",
            context.password_min_length || 12,
            " \u4F4D\u3002"
          ] }),
          Array.isArray(context.password_requirements) && /* @__PURE__ */ jsx29("ul", { children: context.password_requirements.map((requirement) => /* @__PURE__ */ jsx29("li", { children: requirement }, requirement)) })
        ] }),
        fields.filter((field) => !["request_id", "issued_at", "challenge_id", "choice_id", "directory_version", "custom_data", "accepted_terms", "terms_revision", "agreement_locale", "position", "approve", "credential", "registration_captcha_challenge_id", "registration_captcha_token"].includes(field.name) && field.type !== "object" && field.type !== "array" && !(selected === "profile.update")).map((field) => /* @__PURE__ */ jsx29(Field, { label: fallback[selected]?.find((value) => value.name === field.name)?.label || { identifier: "\u8D26\u53F7", password: "\u5BC6\u7801", new_password: "\u65B0\u5BC6\u7801", verification_code: "\u9A8C\u8BC1\u7801", code: "\u9A8C\u8BC1\u5668\u6216\u6062\u590D\u7801", method: "\u9A8C\u8BC1\u65B9\u5F0F", name: "\u59D3\u540D", username: "\u7528\u6237\u540D", email: "\u90AE\u7BB1", phone: "\u624B\u673A\u53F7", mfa_code: "\u9A8C\u8BC1\u5668\u6216\u6062\u590D\u7801", mfa_method: "\u9A8C\u8BC1\u65B9\u5F0F", description: "\u7B80\u4ECB" }[field.name] || field.label || "\u8865\u5145\u4FE1\u606F", children: field.options ? /* @__PURE__ */ jsx29(Select, { required: field.required, disabled: state.busy, value: values[field.name], onChange: (event) => setValues({ ...values, [field.name]: event.target.value }), children: field.options.map((option) => {
          const value = typeof option === "string" ? option : option.value;
          return /* @__PURE__ */ jsx29("option", { value, children: typeof option === "string" ? option : option.label }, value);
        }) }) : /* @__PURE__ */ jsx29(Input, { type: ["password", "email", "tel", "number"].includes(field.type || "") ? field.type : "text", required: field.required, disabled: state.busy, minLength: settingPassword && field.type === "password" ? context.password_min_length || 12 : void 0, autoComplete: field.type === "password" ? settingPassword ? "new-password" : "current-password" : field.name.includes("code") ? "one-time-code" : "off", value: values[field.name] || "", onChange: (event) => setValues({ ...values, [field.name]: event.target.value }) }) }, field.name)),
        selected === "profile.update" && /* @__PURE__ */ jsxs20(Fragment10, { children: [
          ["name", "description"].map((key) => profile.builtin_profile?.[key] && /* @__PURE__ */ jsx29(Field, { label: key === "name" ? "\u59D3\u540D" : "\u7B80\u4ECB", children: /* @__PURE__ */ jsx29(Input, { required: profile.builtin_profile[key].required, readOnly: !profile.builtin_profile[key].editable, value: values["profile_" + key] ?? profile[key] ?? "", onChange: (event) => setValues({ ...values, ["profile_" + key]: event.target.value }) }) }, key)),
          profileFields.map((field) => /* @__PURE__ */ jsx29(FieldValueInput, { field: { ...field, required: !!field.login_required, description: "", sensitive: false }, showKey: false, value: values["custom_" + field.key] ?? fieldText(profile.custom_data?.[field.key] ?? field.default_value, field.data_type), disabled: state.busy, onChange: (value) => setValues({ ...values, ["custom_" + field.key]: value }) }, field.key))
        ] }),
        ["register.email", "sms.register"].includes(selected) && /* @__PURE__ */ jsx29(ExperienceFields, { fields: publicFields, values, setValue: (key, value) => setValues({ ...values, [key]: value }), registration: true, disabled: state.busy }),
        ["agreements.accept", "register.email", "sms.register"].includes(selected) && /* @__PURE__ */ jsx29(AgreementChoices, { terms: agreements, accepted, setAccepted, disabled: state.busy }),
        selected === "consent.approve" && /* @__PURE__ */ jsxs20("div", { children: [
          /* @__PURE__ */ jsxs20("p", { children: [
            "\u5141\u8BB8 ",
            context.app_name || "\u6B64\u5E94\u7528",
            " \u8BBF\u95EE\u4EE5\u4E0B\u4FE1\u606F\uFF1A"
          ] }),
          /* @__PURE__ */ jsx29("ul", { children: (Array.isArray(context.scope) ? context.scope : ["openid"]).map((scope) => /* @__PURE__ */ jsx29("li", { children: { openid: "\u8D26\u6237\u8EAB\u4EFD", profile: "\u57FA\u672C\u8D44\u6599", email: "\u5DF2\u6388\u6743\u90AE\u7BB1", phone: "\u5DF2\u6388\u6743\u624B\u673A\u53F7", offline_access: "\u957F\u671F\u767B\u5F55\uFF08\u53EF\u968F\u65F6\u64A4\u9500\uFF09", rbac: "\u5F53\u524D\u8D26\u6237\u7684\u4E1A\u52A1\u6743\u9650" }[scope] || scope }, scope)) }),
          /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.act("consent.approve", { approve: false })), children: "\u62D2\u7EDD\u6388\u6743" })
        ] }),
        /* @__PURE__ */ jsx29(Button, { type: "submit", variant: "primary", loading: state.busy, disabled: Array.isArray(result.recovery_codes) && !recoveryConfirmed, children: labels[selected] || "\u7EE7\u7EED" }),
        selected === "profile.update" && profile.can_skip && step?.allowed_actions.includes("profile.skip") && /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.act("profile.skip", { directory_version: profile.directory_version })), children: "\u7A0D\u540E\u5B8C\u5584" })
      ] }),
      step?.allowed_actions.includes("passkey.login.options") && (!pending || pending.decision === "authenticate" && !pending.can_confirm && pending.methods?.includes("passkey")) && /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.performPasskey ? client.performPasskey() : client.act("browser.start", { purpose: "passkey" })), children: "\u4F7F\u7528 Passkey" }),
      (!pending || pending.decision === "authenticate" && !pending.can_confirm && pending.methods?.includes("external")) && sources.map((source) => /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy || !step?.allowed_actions.includes("browser.start"), onClick: () => void perform(() => client.act("browser.start", { purpose: "provider", provider_id: source.id })), children: source.name || "\u5916\u90E8\u8EAB\u4EFD\u767B\u5F55" }, source.id)),
      context.home_realm_enabled && step?.allowed_actions.includes("browser.start") && (!pending || pending.decision === "authenticate" && !pending.can_confirm && pending.methods?.includes("external")) && /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.act("browser.start", { purpose: "provider" })), children: "\u901A\u8FC7\u4F01\u4E1A\u90AE\u7BB1\u767B\u5F55" }),
      step?.allowed_actions.includes("captcha.challenge") && /* @__PURE__ */ jsx29(Button, { type: "button", disabled: state.busy, onClick: () => void perform(() => client.performCaptcha(pending?.decision === "choice" && pending.can_create || selected.includes("register") ? "register" : selected.startsWith("email.") ? "email" : "login")), children: "\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1" }),
      /* @__PURE__ */ jsx29(Button, { type: "button", variant: "text", onClick: () => void perform(() => client.cancel()), children: "\u53D6\u6D88\u767B\u5F55" })
    ] }),
    /* @__PURE__ */ jsx29("footer", { children: context.branding?.footer || "AntAuth \xB7 \u5B89\u5168\u8BA4\u8BC1" })
  ] }) });
}
export {
  AuthPanel
};
/*! Bundled license information:

lucide-react/dist/esm/shared/src/utils.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/eye-off.js:
lucide-react/dist/esm/icons/eye.js:
lucide-react/dist/esm/icons/key-round.js:
lucide-react/dist/esm/icons/loader-circle.js:
lucide-react/dist/esm/icons/search.js:
lucide-react/dist/esm/icons/x.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.468.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
