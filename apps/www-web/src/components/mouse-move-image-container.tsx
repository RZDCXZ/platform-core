"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface ComponentProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
}
export default function MouseMoveImageContainer({
  children,
  onClick,
  href,
}: ComponentProps) {
  const [isShow, setIsShow] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const rafPendingRef = useRef(false);
  const insideRef = useRef(false);

  useEffect(() => {
    const updatePosition = (x: number, y: number) => {
      if (!ref.current?.parentElement) return;
      const parent = ref.current.parentElement;
      const pStyle = window.getComputedStyle(parent);
      const pOriginWidth = parseFloat(pStyle.width);
      const pOriginHeight = parseFloat(pStyle.height);
      const parentRect = parent.getBoundingClientRect();
      const pTop = parentRect.top;
      const pBottom = parentRect.bottom;
      const pLeft = parentRect.left;
      const pRight = parentRect.right;

      // 找到背景图(第一个 img 元素)
      const bgImage = parent.querySelector<HTMLImageElement>("img:first-child");

      const inside = x <= pRight && x >= pLeft && y <= pBottom && y >= pTop;
      insideRef.current = inside;
      if (inside) {
        // 鼠标在区域内,添加缩放效果
        if (bgImage) bgImage.classList.add("scale-110");
        setIsShow(true);
        const maxHalfWidth = Math.min(pRight - x, x - pLeft);
        const maxHalfHeight = Math.min(pBottom - y, y - pTop);
        const edge = Math.min(2 * maxHalfHeight, 2 * maxHalfWidth);
        const node = ref.current;
        if (!node) return;
        node.style.position = "absolute";
        node.style.top = `${((y - pTop) / parentRect.height) * pOriginHeight - edge / 2}px`;
        node.style.left = `${((x - pLeft) / parentRect.width) * pOriginWidth - edge / 2}px`;
        node.style.width = `${edge}px`;
        node.style.height = `${edge}px`;
      } else {
        // 鼠标离开区域,移除缩放效果
        if (bgImage) bgImage.classList.remove("scale-110");
        setIsShow(false);
      }
    };

    const scheduleUpdateFromLastPos = () => {
      if (rafPendingRef.current) return;
      rafPendingRef.current = true;
      window.requestAnimationFrame(() => {
        rafPendingRef.current = false;
        if (!lastPosRef.current) return;
        updatePosition(lastPosRef.current.x, lastPosRef.current.y);
      });
    };

    const handleMouseMove = (event: MouseEvent) => {
      lastPosRef.current = { x: event.clientX, y: event.clientY };
      updatePosition(event.clientX, event.clientY);
    };

    // 在滚动/尺寸变化时，根据最后一次鼠标位置重算
    const handleScroll = () => scheduleUpdateFromLastPos();
    const handleResize = () => scheduleUpdateFromLastPos();
    const handleWheel = () => scheduleUpdateFromLastPos();

    // 监听所有可滚动的祖先节点
    const getScrollableAncestors = (el: Element | null) => {
      const result: Element[] = [];
      let node: Element | null = el?.parentElement ?? null;
      while (node) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        const overflowX = style.overflowX;
        const canScrollY =
          (overflowY === "auto" || overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight;
        const canScrollX =
          (overflowX === "auto" || overflowX === "scroll") &&
          node.scrollWidth > node.clientWidth;
        if (canScrollX || canScrollY) result.push(node);
        node = node.parentElement;
      }
      return result;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: true });

    const ancestors = getScrollableAncestors(ref.current);
    ancestors.forEach((a) =>
      a.addEventListener("scroll", handleScroll, { passive: true }),
    );

    return () => {
      window.removeEventListener("mousemove", handleMouseMove as EventListener);
      window.removeEventListener("scroll", handleScroll as EventListener);
      window.removeEventListener("resize", handleResize as EventListener);
      window.removeEventListener("wheel", handleWheel as EventListener);
      ancestors.forEach((a) =>
        a.removeEventListener("scroll", handleScroll as EventListener),
      );
    };
  }, []);
  let content;
  if (isShow) {
    content = href ? <Link href={href}>{children}</Link> : children;
  } else {
    content = null;
  }
  return onClick ? (
    <div
      className="flex items-center justify-center"
      onClick={onClick}
      ref={ref}
    >
      {isShow ? children : null}
    </div>
  ) : (
    <div className="flex items-center justify-center" ref={ref}>
      {content}
    </div>
  );
}
