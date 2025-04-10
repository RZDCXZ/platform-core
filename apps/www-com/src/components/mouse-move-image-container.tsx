"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";

import { SHOP_URL } from "src/config";

interface ComponentProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
}
export default function MouseMoveImageContainer({
  children,
  onClick,
  href = SHOP_URL,
}: ComponentProps) {
  const [isShow, setIsShow] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (ref.current?.parentElement) {
        const pStyle = window.getComputedStyle(ref.current.parentElement);
        const pOriginWidth = parseFloat(pStyle.width);
        const pOriginHeight = parseFloat(pStyle.height);
        const parentRect = ref.current.parentElement.getBoundingClientRect();
        const x = event.clientX;
        const y = event.clientY;
        const pTop = parentRect.top;
        const pBottom = parentRect.bottom;
        const pLeft = parentRect.left;
        const pRight = parentRect.right;

        if (x <= pRight && x >= pLeft && y <= pBottom && y >= pTop) {
          setIsShow(true);
          const maxHalfWidth = Math.min(pRight - x, x - pLeft);
          const maxHalfHeight = Math.min(pBottom - y, y - pTop);
          const edge = Math.min(2 * maxHalfHeight, 2 * maxHalfWidth);
          ref.current.style.position = "absolute";
          ref.current.style.top = `${((y - pTop) / parentRect.height) * pOriginHeight - edge / 2}px`;
          ref.current.style.left = `${((x - pLeft) / parentRect.width) * pOriginWidth - edge / 2}px`;
          ref.current.style.width = `${edge}px`;
          ref.current.style.height = `${edge}px`;
        } else {
          setIsShow(false);
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isShow]);
  let content;
  if (isShow) {
    content = href ? <Link href={href}>{children}</Link> : children;
  } else {
    content = null;
  }
  return onClick ? (
    <div
      className="flex justify-center items-center"
      onClick={onClick}
      ref={ref}
    >
      {isShow ? children : null}
    </div>
  ) : (
    <div className="flex justify-center items-center" ref={ref}>
      {content}
    </div>
  );
}
