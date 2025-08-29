"use client";

import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

interface TagOption {
  value: string | number;
  label: string;
  color?: string;
}

interface SmartTagListProps {
  tags: TagOption[];
  className?: string;
  renderType?: "tag" | "text";
  openDelay?: number;
  closeDelay?: number;
  preferredWidth?: number;
}

export function SmartTagList({
  tags,
  className = "",
  renderType = "tag",
  openDelay = 0,
  closeDelay = 100,
  preferredWidth,
}: SmartTagListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [tagWidths, setTagWidths] = useState<number[]>([]);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [idealWidth, setIdealWidth] = useState<number | undefined>(undefined);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // 监听容器宽度变化
  useEffect(() => {
    if (!containerRef.current) return;

    // 立即获取初始宽度
    const initialWidth = containerRef.current.offsetWidth;
    if (initialWidth > 0) {
      setContainerWidth(initialWidth);
      setIsInitialized(true);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        if (newWidth > 0) {
          setContainerWidth(newWidth);
          if (!isInitialized) {
            setIsInitialized(true);
          }
        }
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => {
      resizeObserver.disconnect();
    };
  }, [isInitialized]);

  // 测量每个标签的宽度
  useEffect(() => {
    if (tags.length === 0) return;
    // 保证 tagRefs.current 长度和 tags 一致
    tagRefs.current = tagRefs.current.slice(0, tags.length);
    // 获取每个 tag 的实际宽度
    const widths = tagRefs.current.map((el) => el?.offsetWidth || 0);
    setTagWidths(widths);

    // 计算理想宽度
    if (
      preferredWidth &&
      widths.length === tags.length &&
      widths.every((w) => w > 0)
    ) {
      const gapWidth = 8; // gap-2 = 8px
      const totalTagsWidth = widths.reduce(
        (sum, width, index) => sum + width + (index > 0 ? gapWidth : 0),
        0,
      );
      setIdealWidth(Math.min(totalTagsWidth, preferredWidth));
    }
  }, [tags, containerWidth, preferredWidth]);

  // 计算可见标签
  const { visibleTags, hiddenCount } = (() => {
    if (
      !isInitialized ||
      containerWidth === 0 ||
      tagWidths.length !== tags.length
    ) {
      // 未初始化时显示前3个标签，避免闪动
      const fallbackVisibleCount = Math.min(3, tags.length);
      return {
        visibleTags: tags.slice(0, fallbackVisibleCount),
        hiddenCount: Math.max(0, tags.length - fallbackVisibleCount),
      };
    }

    // 先尝试显示所有标签
    const gapWidth = 8; // gap-2 = 8px
    let totalWidth = 0;
    let count = 0;

    // 计算所有标签的总宽度
    for (let i = 0; i < tagWidths.length; i++) {
      const tagWidth = tagWidths[i];
      const nextWidth = totalWidth + tagWidth + (i > 0 ? gapWidth : 0);

      if (nextWidth <= containerWidth) {
        totalWidth = nextWidth;
        count++;
      } else {
        break;
      }
    }

    // 如果不能显示所有标签，需要为+n预留空间
    if (count < tags.length) {
      const plusBadgeWidth = 30; // +n标签的估计宽度
      const availableSpace = containerWidth - plusBadgeWidth - gapWidth;

      // 重新计算在预留+n空间后能显示多少标签
      totalWidth = 0;
      count = 0;

      for (let i = 0; i < tagWidths.length; i++) {
        const tagWidth = tagWidths[i];
        const nextWidth = totalWidth + tagWidth + (i > 0 ? gapWidth : 0);

        if (nextWidth <= availableSpace) {
          totalWidth = nextWidth;
          count++;
        } else {
          break;
        }
      }
    }

    return {
      visibleTags: tags.slice(0, count),
      hiddenCount: tags.length - count,
    };
  })();

  if (tags.length === 0) {
    return null;
  }

  // 根据是否有隐藏标签决定是否使用 HoverCard
  if (hiddenCount > 0) {
    // 有隐藏标签时，使用 HoverCard
    return (
      <HoverCard openDelay={openDelay} closeDelay={closeDelay}>
        <HoverCardTrigger asChild>
          <div
            ref={containerRef}
            className={`flex h-full w-full items-center gap-2 overflow-hidden ${className}`}
            style={
              preferredWidth && idealWidth
                ? {
                    minWidth: idealWidth,
                  }
                : undefined
            }
          >
            {/* 用于测量宽度的隐藏元素 */}
            <span className="pointer-events-none invisible absolute h-0 overflow-hidden">
              {tags.map((tag, idx) => (
                <span
                  key={tag.value}
                  ref={(el) => {
                    tagRefs.current[idx] = el;
                  }}
                  className={
                    renderType === "tag"
                      ? "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold"
                      : "inline-flex w-fit"
                  }
                >
                  {renderType === "tag" ? tag.label : `${tag.label};`}
                </span>
              ))}
            </span>

            {/* 可见标签 */}
            {visibleTags.map((tag, index) =>
              renderType === "tag" ? (
                <Badge
                  key={`visible-${tag.value}-${index}`}
                  variant="secondary"
                  style={{
                    color: tag.color,
                    backgroundColor: tag.color ? `${tag.color}1A` : undefined,
                  }}
                  className="shrink-0"
                >
                  {tag.label}
                </Badge>
              ) : (
                <span
                  key={`visible-text-${tag.value}-${index}`}
                  className="inline-flex w-fit"
                  style={{ color: tag.color }}
                >
                  {tag.label};
                </span>
              ),
            )}

            {/* +n 显示隐藏标签数量 */}
            {renderType === "tag" ? (
              <Badge
                variant="secondary"
                className="text-muted-foreground shrink-0"
              >
                +{hiddenCount}
              </Badge>
            ) : (
              <span className="text-muted-foreground inline-flex w-fit">
                +{hiddenCount}
              </span>
            )}
          </div>
        </HoverCardTrigger>
        <HoverCardContent
          className="w-auto overflow-scroll"
          style={{
            width: containerWidth > 0 ? `${containerWidth}px` : "auto",
          }}
          collisionPadding={32} // 设置碰撞边距为 32px
        >
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) =>
                renderType === "tag" ? (
                  <Badge
                    key={`all-${tag.value}-${index}`}
                    variant="secondary"
                    style={{
                      color: tag.color,
                      backgroundColor: tag.color ? `${tag.color}1A` : undefined,
                    }}
                  >
                    {tag.label}
                  </Badge>
                ) : (
                  <span
                    key={`all-text-${tag.value}-${index}`}
                    className="inline-flex w-fit"
                    style={{ color: tag.color }}
                  >
                    {tag.label};
                  </span>
                ),
              )}
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    );
  }

  // 没有隐藏标签时，直接返回普通容器
  return (
    <div
      ref={containerRef}
      className={`flex h-full w-full items-center gap-2 overflow-hidden ${className}`}
      style={
        preferredWidth && idealWidth
          ? {
              minWidth: idealWidth,
            }
          : undefined
      }
    >
      {/* 用于测量宽度的隐藏元素 */}
      <span className="pointer-events-none invisible absolute h-0 overflow-hidden">
        {tags.map((tag, idx) => (
          <span
            key={tag.value}
            ref={(el) => {
              tagRefs.current[idx] = el;
            }}
            className={
              renderType === "tag"
                ? "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold"
                : "inline-flex w-fit"
            }
          >
            {renderType === "tag" ? tag.label : `${tag.label};`}
          </span>
        ))}
      </span>

      {/* 可见标签 */}
      {visibleTags.map((tag, index) =>
        renderType === "tag" ? (
          <Badge
            key={`visible-${tag.value}-${index}`}
            variant="secondary"
            style={{
              color: tag.color,
              backgroundColor: tag.color ? `${tag.color}1A` : undefined,
            }}
            className="shrink-0"
          >
            {tag.label}
          </Badge>
        ) : (
          <span
            key={`visible-text-${tag.value}-${index}`}
            className="inline-flex w-fit"
            style={{ color: tag.color }}
          >
            {tag.label};
          </span>
        ),
      )}
    </div>
  );
}
