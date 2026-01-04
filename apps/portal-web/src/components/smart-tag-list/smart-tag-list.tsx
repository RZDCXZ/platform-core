"use client";

import { useLayoutEffect, useRef, useState } from "react";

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
  const lastWidthRef = useRef<number>(0);

  // 监听容器宽度变化（首帧前拿到初始宽度，减少闪动）
  useLayoutEffect(() => {
    if (!containerRef.current) return;

    // 立即获取初始宽度
    const initialWidth = containerRef.current.offsetWidth;
    if (initialWidth > 0) {
      lastWidthRef.current = initialWidth;
      setContainerWidth(initialWidth);
      setIsInitialized(true);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        // 只在宽度真正变化时更新（使用阈值避免浮点误差）
        if (newWidth > 0 && Math.abs(newWidth - lastWidthRef.current) > 0.5) {
          lastWidthRef.current = newWidth;
          setContainerWidth(newWidth);
          setIsInitialized(true);
        }
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // 测量每个标签的宽度
  useLayoutEffect(() => {
    if (tags.length === 0 || !isInitialized) return;

    // 保证 tagRefs.current 长度和 tags 一致
    tagRefs.current = tagRefs.current.slice(0, tags.length);

    const measure = () => tagRefs.current.map((el) => el?.offsetWidth || 0);
    let widths = measure();

    const apply = (w: number[]) => {
      if (w.every((x) => x > 0)) {
        // 只在宽度真正变化时更新状态
        const hasChanged =
          w.length !== tagWidths.length ||
          w.some((width, i) => width !== tagWidths[i]);

        if (hasChanged) {
          setTagWidths(w);

          if (preferredWidth && w.length === tags.length) {
            const gapWidth = 8; // gap-2 = 8px
            const totalTagsWidth = w.reduce(
              (sum, width, index) => sum + width + (index > 0 ? gapWidth : 0),
              0,
            );
            setIdealWidth(Math.min(totalTagsWidth, preferredWidth));
          }
        }
        return true;
      }
      return false;
    };

    if (!apply(widths)) {
      const rafId = requestAnimationFrame(() => {
        widths = measure();
        apply(widths);
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [tags, preferredWidth, isInitialized, tagWidths]);

  // 计算可见标签
  const { visibleTags, hiddenCount } = (() => {
    if (
      !isInitialized ||
      containerWidth === 0 ||
      tagWidths.length !== tags.length
    ) {
      // 未完成测量前不展示标签，避免进入页面的可见数量抖动
      const fallbackVisibleCount = 0;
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

  // 根据是否有隐藏标签决定是否使用 HoverCard
  if (hiddenCount > 0 && tags.length > 0) {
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
            <span className="pointer-events-none invisible absolute left-0 top-0 flex gap-2 whitespace-nowrap">
              {tags.map((tag, idx) => (
                <span
                  key={`measure-${tag.value}-${idx}`}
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

  // 没有隐藏标签时，直接返回普通容器（即使没有标签也挂载容器，确保观察到宽度变化）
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
      <span className="pointer-events-none invisible absolute left-0 top-0 flex gap-2 whitespace-nowrap">
        {tags.map((tag, idx) => (
          <span
            key={`measure-${tag.value}-${idx}`}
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
      {tags.length > 0 &&
        visibleTags.map((tag, index) =>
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
