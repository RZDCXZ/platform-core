"use client";

import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { reorder } from "@atlaskit/pragmatic-drag-and-drop/reorder";
import { getReorderDestinationIndex } from "@atlaskit/pragmatic-drag-and-drop-hitbox/util/get-reorder-destination-index";
import { useCallback, useEffect } from "react";

import { cn } from "@/lib/utils";

import { isItemData, SortListItem } from "./sort-list-item";

import type { Edge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import type { ReactNode } from "react";

interface SortListProps<T> {
  /** 列表数据 */
  items: T[];
  /** 更新列表数据的回调函数 */
  onItemsChange: (items: T[]) => void;
  /** 当前选中的项目 */
  currentItem?: T | null;
  /** 选择项目的回调函数 */
  onSelectItem?: (item: T, index: number) => void;
  /** 是否正在加载 */
  isLoading?: boolean;
  /** 自定义渲染项目内容的函数 */
  renderItem?: (item: T, index: number) => ReactNode;
  /** 拖拽区域ID，用于区分不同的拖拽区域 */
  dragId?: string;
  /** 列表容器的CSS类名 */
  className?: string;
  /** 是否显示拖拽手柄 */
  showDragHandle?: boolean;
  /** 项目容器的CSS类名 */
  itemClassName?: string;
  disabled?: boolean;
}

export function SortList<T>({
  items,
  onItemsChange,
  currentItem,
  onSelectItem,
  isLoading = false,
  renderItem,
  dragId = "default",
  className = "",
  showDragHandle = true,
  itemClassName = "",
  disabled = false,
}: SortListProps<T>) {
  const reorderItem = useCallback(
    ({
      startIndex,
      indexOfTarget,
      closestEdgeOfTarget,
    }: {
      startIndex: number;
      indexOfTarget: number;
      closestEdgeOfTarget: Edge | null;
    }) => {
      const finishIndex = getReorderDestinationIndex({
        startIndex,
        closestEdgeOfTarget,
        indexOfTarget,
        axis: "vertical",
      });

      if (finishIndex === startIndex) {
        return;
      }

      onItemsChange(
        reorder({
          list: items,
          startIndex,
          finishIndex,
        }),
      );
    },
    [onItemsChange, items],
  );

  const handleDrop = useCallback(
    ({
      location,
      source,
    }: {
      location: { current: { dropTargets: unknown[] } };
      source: { data: unknown };
    }) => {
      const target = location.current.dropTargets[0] as
        | { data: unknown }
        | undefined;

      if (!target || !source) {
        return false;
      }
      const sourceData = source.data as { itemId: string };
      const targetData = target.data as {
        itemId: string;
        closestEdge: string;
        shouldShowIndicator?: boolean;
      };

      // 检查是否应该显示指示线，如果不显示则不更新数据
      if (targetData.shouldShowIndicator === false) {
        return false;
      }

      // 使用索引作为唯一标识符，避免相同title导致的查找问题
      const startIndex = parseInt(sourceData.itemId as string, 10);
      const targetIndex = parseInt(targetData.itemId as string, 10);

      // 验证索引是否有效
      if (
        !isNaN(startIndex) &&
        !isNaN(targetIndex) &&
        startIndex >= 0 &&
        startIndex < items.length &&
        targetIndex >= 0 &&
        targetIndex < items.length
      ) {
        const closestEdge = targetData.closestEdge as Edge | null;
        const finishIndex = getReorderDestinationIndex({
          startIndex,
          closestEdgeOfTarget: closestEdge,
          indexOfTarget: targetIndex,
          axis: "vertical",
        });

        if (finishIndex !== startIndex) {
          onItemsChange(
            reorder({
              list: items,
              startIndex,
              finishIndex,
            }),
          );
        }
      }
    },
    [items, onItemsChange],
  );

  useEffect(
    () =>
      monitorForElements({
        canMonitor({ source }) {
          return (
            isItemData(source.data) &&
            (source.data as { dragId?: string }).dragId === dragId
          );
        },
        onDrop: handleDrop,
      }),
    [handleDrop, dragId],
  );

  return (
    <div
      className={cn(
        className,
        "flex w-full flex-col items-center justify-start overflow-auto overflow-x-hidden py-2",
      )}
    >
      {items.map((item, index) => (
        <SortListItem
          index={index}
          item={{ ...item, index }}
          key={`${index + 1}`}
          reorderItem={reorderItem}
          isSelected={currentItem === item}
          onSelect={() => onSelectItem?.(item, index)}
          isLoading={isLoading}
          renderItem={renderItem}
          dragId={dragId}
          showDragHandle={showDragHandle}
          itemClassName={itemClassName}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
