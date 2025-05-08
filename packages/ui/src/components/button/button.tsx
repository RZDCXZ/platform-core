import { forwardRef } from "react";

import { cn } from "../../helpers";
import { Loading } from "../loading";

import type {
  ComponentColor,
  ComponentShape,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ElementType,
  HTMLAttributes,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactElement,
  ReactNode,
} from "react";

interface ITagProps {
  a: {
    attr: AnchorHTMLAttributes<HTMLAnchorElement>;
    ele: HTMLAnchorElement;
  };
  button: {
    attr: ButtonHTMLAttributes<HTMLButtonElement>;
    ele: HTMLButtonElement;
  };
  div: {
    attr: HTMLAttributes<HTMLDivElement>;
    ele: HTMLDivElement;
  };
  img: {
    attr: ImgHTMLAttributes<HTMLImageElement>;
    ele: HTMLImageElement;
  };
  input: {
    attr: InputHTMLAttributes<HTMLInputElement>;
    ele: HTMLInputElement;
  };
  label: {
    attr: LabelHTMLAttributes<HTMLLabelElement>;
    ele: HTMLLabelElement;
  };
  span: {
    attr: HTMLAttributes<HTMLSpanElement>;
    ele: HTMLSpanElement;
  };
}

type GetTagProps<T extends ElementType> = T extends keyof ITagProps
  ? ITagProps[T]
  : ITagProps["button"];

export type ButtonProps<
  T extends ElementType = "button",
  A extends HTMLAttributes<HTMLElement> = GetTagProps<T>["attr"],
> = Omit<A, "color" | "size"> &
  IComponentBaseProps & {
    shape?: ComponentShape;
    size?: ComponentSize;
    variant?: "outline" | "link";
    color?: ComponentColor;
    glass?: boolean;
    wide?: boolean;
    fullWidth?: boolean;
    responsive?: boolean;
    animation?: boolean;
    loading?: boolean;
    active?: boolean;
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    disabled?: boolean;
    tag?: T;
  };
//  https://developer.mozilla.org/en-US/docs/Glossary/Void_element
const VoidElementList: ElementType[] = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "keygen",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
];
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      shape,
      size,
      variant,
      color,
      glass,
      startIcon,
      endIcon,
      wide,
      fullWidth,
      responsive,
      animation = true,
      loading,
      active,
      disabled,
      dataTheme,
      className,
      style,
      tag = "button",
      ...props
    },
    ref,
  ): ReactElement => {
    const Tag = tag;
    const classes = cn("ui-btn", className, {
      "ui-gap-2": (startIcon && !loading) || endIcon,
      "ui-btn-lg": size === "lg",
      "ui-btn-md": size === "md",
      "ui-btn-sm": size === "sm",
      "ui-btn-xs": size === "xs",
      "ui-btn-circle": shape === "circle",
      "ui-btn-square": shape === "square",
      "ui-btn-outline": variant === "outline",
      "ui-btn-link": variant === "link",
      "ui-btn-neutral": color === "neutral",
      "ui-btn-primary": color === "primary",
      "ui-btn-secondary": color === "secondary",
      "ui-btn-accent": color === "accent",
      "ui-btn-info": color === "info",
      "ui-btn-success": color === "success",
      "ui-btn-warning": color === "warning",
      "ui-btn-error": color === "error",
      "ui-btn-ghost": color === "ghost",
      "ui-glass": glass,
      "ui-btn-wide": wide,
      "ui-btn-block": fullWidth,
      "ui-btn-xs sm:ui-btn-sm md:ui-btn-md lg:ui-btn-lg": responsive,
      "ui-no-animation": !animation,
      "ui-btn-active": active,
      "ui-btn-disabled": disabled,
    });
    if (VoidElementList.includes(Tag)) {
      return (
        <Tag
          {...props}
          className={classes}
          data-theme={dataTheme}
          disabled={disabled}
          ref={ref}
          style={style}
        />
      );
    }
    return (
      <Tag
        {...props}
        className={classes}
        data-theme={dataTheme}
        disabled={disabled}
        ref={ref}
        style={style}
      >
        {loading ? <Loading size={size} /> : null}
        {startIcon && !loading ? startIcon : null}
        {children}
        {endIcon ? endIcon : null}
      </Tag>
    );
  },
);

Button.displayName = "Button";

export default Button;
