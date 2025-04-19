import type { DetailsHTMLAttributes, ReactNode } from "react";
import { forwardRef, useState, useEffect, useRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type TriggerSubMenuAction = "hover" | "click";

export type MenuDetailsProps = DetailsHTMLAttributes<HTMLDetailsElement> &
  IComponentBaseProps & {
    label: ReactNode;
    open?: boolean;
    subMenuCloseDelay?: number;
    triggerSubMenuAction?: TriggerSubMenuAction;
  };

const MenuDetails = forwardRef<HTMLDetailsElement, MenuDetailsProps>(
  (
    {
      className,
      label,
      open: controlledOpen,
      subMenuCloseDelay = 330,
      triggerSubMenuAction = "hover",
      children,
      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(controlledOpen);
    const closeTimerRef = useRef<NodeJS.Timeout | null>(null);

    // 同步受控组件的 open 状态
    useEffect(() => {
      if (controlledOpen !== undefined) {
        setIsOpen(controlledOpen);
      }
    }, [controlledOpen]);

    // 处理鼠标悬停事件
    const handleMouseEnter = () => {
      // 清除关闭定时器
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      if (triggerSubMenuAction === "hover") {
        setIsOpen(true);
      }
    };

    const handleMouseLeave = () => {
      if (triggerSubMenuAction === "hover") {
        // 设置延迟关闭定时器，给用户一些时间移动到子菜单
        closeTimerRef.current = setTimeout(() => {
          setIsOpen(false);
        }, subMenuCloseDelay); // 使用可配置的延迟时间
      }
    };

    // 处理点击事件
    const handleClick = (e: React.MouseEvent) => {
      if (triggerSubMenuAction === "click") {
        // 原生 details 元素会自动切换 open 状态，这里不需要额外处理
        return;
      }

      // 如果是 hover 模式，阻止点击事件的默认行为（切换 open 状态）
      e.preventDefault();
    };

    // 清理定时器
    useEffect(() => {
      return () => {
        if (closeTimerRef.current) {
          clearTimeout(closeTimerRef.current);
        }
      };
    }, []);

    return (
      <details
        className={cn(
          className,
          "ui-group ui-relative",
          isOpen && "ui-menu-open",
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        open={isOpen}
        ref={ref}
        {...props}
      >
        <summary
          className="ui-whitespace-nowrap ui-cursor-pointer"
          onClick={handleClick}
        >
          {label}
        </summary>
        <ul className="ui-z-10 ui-relative">{children}</ul>
      </details>
    );
  },
);

MenuDetails.displayName = "MenuDetails";

export default MenuDetails;
