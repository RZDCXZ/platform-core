import { Children, cloneElement, forwardRef } from "react";

import { cn } from "../../helpers";
import { isSingleStringChild } from "../utils";

import type {
  ComponentColor,
  ComponentShape,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export type AvatarProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> &
  IComponentBaseProps & {
    src?: string;
    letters?: string;
    size?: ComponentSize | number;
    shape?: ComponentShape;
    color?: Exclude<ComponentColor, "ghost">;
    border?: boolean;
    borderColor?: Exclude<ComponentColor, "ghost">;
    online?: boolean;
    offline?: boolean;
    innerClassName?: string;
    children?: ReactNode;
    alt?: string;
  };

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      size = "md",
      src,
      letters,
      shape,
      color,
      border,
      borderColor,
      online,
      offline,
      dataTheme,
      className,
      innerClassName,
      children,
      alt,
      ...props
    },
    ref,
  ): ReactElement => {
    const containerClasses = cn("ui-avatar", className, {
      "ui-online": online,
      "ui-offline": offline,
      "ui-placeholder": !src,
    });

    const imgClasses = cn(innerClassName, {
      "ui-ring ui-ring-offset-base-100 ui-ring-offset-2": border,
      "ui-ring-accent": borderColor === "accent",
      "ui-ring-error": borderColor === "error",
      "ui-ring-info": borderColor === "info",
      "ui-ring-neutral": borderColor === "neutral",
      "ui-ring-primary": borderColor === "primary",
      "ui-ring-secondary": borderColor === "secondary",
      "ui-ring-success": borderColor === "success",
      "ui-ring-warning": borderColor === "warning",
      "ui-rounded-btn": shape === "square",
      "ui-rounded-full": shape === "circle",
      "ui-w-32 ui-h-32": size === "lg",
      "ui-w-24 ui-h-24": size === "md",
      "ui-w-14 ui-h-14": size === "sm",
      "ui-w-10 ui-h-10": size === "xs",
    });

    const placeholderClasses = cn(innerClassName, {
      "ui-bg-neutral-focus": !color,
      "ui-text-neutral-content": !color || color === "neutral",
      "ui-bg-accent": color === "accent",
      "ui-bg-error": color === "error",
      "ui-bg-info": color === "info",
      "ui-bg-neutral": color === "neutral",
      "ui-bg-primary": color === "primary",
      "ui-bg-secondary": color === "secondary",
      "ui-bg-success": color === "success",
      "ui-bg-warning": color === "warning",
      "ui-text-accent-content": color === "accent",
      "ui-text-error-content": color === "error",
      "ui-text-info-content": color === "info",
      "ui-text-primary-content": color === "primary",
      "ui-text-secondary-content": color === "secondary",
      "ui-text-success-content": color === "success",
      "ui-text-warning-content": color === "warning",
      "ui-ring ui-ring-offset-base-100 ui-ring-offset-2": border,
      "ui-ring-accent": borderColor === "accent",
      "ui-ring-error": borderColor === "error",
      "ui-ring-info": borderColor === "info",
      "ui-ring-neutral": borderColor === "neutral",
      "ui-ring-primary": borderColor === "primary",
      "ui-ring-secondary": borderColor === "secondary",
      "ui-ring-success": borderColor === "success",
      "ui-ring-warning": borderColor === "warning",
      "ui-rounded-btn": shape === "square",
      "ui-rounded-full": shape === "circle",
      "ui-w-32 ui-h-32 ui-text-3xl": size === "lg",
      "ui-w-24 ui-h-24 ui-text-xl": size === "md",
      "ui-w-14 ui-h-14": size === "sm",
      "ui-w-10 ui-h-10": size === "xs",
    });

    const customImgDimension =
      typeof size === "number"
        ? {
            width: size,
            height: size,
          }
        : {};

    const renderAvatarContents = () => {
      // Base case, if src is provided, render img
      if (src) {
        return (
          <div className={imgClasses} style={customImgDimension}>
            <img alt={alt} src={src} />
          </div>
        );
      }
      // Render a text avatar if letters are provided, or a single child that is a string
      else if (letters || isSingleStringChild(children)) {
        return (
          <div className={placeholderClasses} style={customImgDimension}>
            <span>{letters ? letters : children}</span>
          </div>
        );
      }
      // Render if a single, not string child was provided (allows for SVGs) and merges classes and styles
      else if (Children.count(children) === 1) {
        const firstChild = Children.only(children) as ReactElement;
        return cloneElement(firstChild, {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- 模板遗留问题，暂时忽略
          className: cn(imgClasses, firstChild.props.className as string),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- 模板遗留问题，暂时忽略
          style: {
            ...customImgDimension,
            ...firstChild.props.style,
          },
        });
      }
      // Render a wrapping div around all children if there is more than one child.

      return (
        <div className={imgClasses} style={customImgDimension}>
          {children}
        </div>
      );
    };

    return (
      <div
        aria-label="Avatar photo"
        {...props}
        className={containerClasses}
        data-theme={dataTheme}
        ref={ref}
      >
        {renderAvatarContents()}
      </div>
    );
  },
);

Avatar.displayName = "Avatar";

export default Avatar;
