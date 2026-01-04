import { useEffect, useMemo, useState } from "react";
import { useMeasure } from "react-use";

export interface UseResponsiveCollapseOptions<T = unknown> {
  /** 展示项列表 */
  items: T[];
  /** 每个展示项的宽度（像素），默认280px */
  itemWidth?: number;
  /** 固定按钮区域宽度（像素），默认258px */
  fixedButtonWidth?: number;
  /** 展示项之间的间距（像素），默认12px */
  gap?: number;
  /** 是否禁用折叠功能，默认false */
  disabled?: boolean;
}

export interface UseResponsiveCollapseResult<T> {
  /** 容器引用，需要绑定到容器元素 */
  containerRef: (element: HTMLElement | null) => void;
  /** 容器宽度 */
  containerWidth: number;
  /** 第一行显示的展示项 */
  firstRowItems: T[];
  /** 折叠的剩余展示项 */
  remainingItems: T[];
  /** 是否需要显示折叠功能 */
  shouldShowCollapse: boolean;
  /** 折叠状态 */
  isCollapsed: boolean;
  /** 设置折叠状态 */
  setIsCollapsed: (collapsed: boolean) => void;
  /** 每行能容纳的最大列数 */
  maxColumnsPerRow: number;
  /** 计算配置信息（用于调试） */
  debugInfo: {
    availableWidth: number;
    fixedButtonWidth: number;
    itemWidth: number;
    gap: number;
    totalItems: number;
  };
}

/**
 * 响应式折叠 hook
 *
 * 用于实现响应式布局的折叠功能，当展示项超过一行时自动折叠，只显示第一行内容
 *
 * @param options 配置选项
 * @returns 折叠相关的状态和方法
 *
 * @example
 * ```tsx
 * const {
 *   containerRef,
 *   firstRowItems,
 *   remainingItems,
 *   shouldShowCollapse,
 *   isCollapsed,
 *   setIsCollapsed
 * } = useResponsiveCollapse({
 *   items: formColumns,
 *   itemWidth: 280,
 *   fixedButtonWidth: 258
 * });
 * ```
 */
export function useResponsiveCollapse<T = unknown>({
  items,
  itemWidth = 280,
  fixedButtonWidth = 258,
  gap = 12,
  disabled = false,
}: UseResponsiveCollapseOptions<T>): UseResponsiveCollapseResult<T> {
  const [isCollapsed, setIsCollapsed] = useState(true);

  // 使用 react-use 的 useMeasure 监听容器尺寸变化
  const [containerRef, { width: containerWidth = 0 }] =
    useMeasure<HTMLElement>();

  // 计算布局配置（只依赖容器尺寸和配置，不依赖折叠状态）
  const layoutConfig = useMemo(() => {
    if (disabled) {
      return {
        maxColumnsPerRow: items.length,
        shouldShowCollapse: false,
        debugInfo: {
          availableWidth: 0,
          fixedButtonWidth,
          itemWidth,
          gap,
          totalItems: items.length,
        },
      };
    }

    if (containerWidth === 0) {
      return {
        maxColumnsPerRow: 1,
        shouldShowCollapse: items.length > 1,
        debugInfo: {
          availableWidth: 0,
          fixedButtonWidth,
          itemWidth,
          gap,
          totalItems: items.length,
        },
      };
    }

    // 计算可用宽度
    const availableWidth = Math.max(
      itemWidth,
      containerWidth - fixedButtonWidth,
    );

    // 计算每行能容纳的最大列数
    const maxColumnsPerRow = Math.max(
      1,
      Math.floor((availableWidth + gap) / (itemWidth + gap)),
    );

    // 判断是否需要折叠
    const shouldShowCollapse = items.length > maxColumnsPerRow;

    return {
      maxColumnsPerRow,
      shouldShowCollapse,
      debugInfo: {
        availableWidth,
        fixedButtonWidth,
        itemWidth,
        gap,
        totalItems: items.length,
      },
    };
  }, [
    items.length,
    itemWidth,
    fixedButtonWidth,
    gap,
    containerWidth,
    disabled,
  ]);

  // 根据折叠状态计算项目分割（这个计算很轻量，每次重新计算也没问题）
  const { firstRowItems, remainingItems } = useMemo(() => {
    if (disabled || !layoutConfig.shouldShowCollapse) {
      return {
        firstRowItems: items,
        remainingItems: [],
      };
    }

    const firstRowCount = layoutConfig.maxColumnsPerRow;
    return {
      firstRowItems: items.slice(0, firstRowCount),
      remainingItems: items.slice(firstRowCount),
    };
  }, [
    items,
    layoutConfig.maxColumnsPerRow,
    layoutConfig.shouldShowCollapse,
    disabled,
  ]);

  // 当不需要折叠时，自动展开
  useEffect(() => {
    if (!layoutConfig.shouldShowCollapse && isCollapsed) {
      setIsCollapsed(false);
    }
  }, [layoutConfig.shouldShowCollapse, isCollapsed]);

  return {
    containerRef: containerRef as (element: HTMLElement | null) => void,
    containerWidth,
    firstRowItems,
    remainingItems,
    shouldShowCollapse: layoutConfig.shouldShowCollapse,
    isCollapsed,
    setIsCollapsed,
    maxColumnsPerRow: layoutConfig.maxColumnsPerRow,
    debugInfo: layoutConfig.debugInfo,
  };
}
