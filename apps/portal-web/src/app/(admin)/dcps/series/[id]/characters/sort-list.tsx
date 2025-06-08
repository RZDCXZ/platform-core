"use client";

import { useCallback, useEffect } from "react";

import {
  isItemData,
  SortListItem,
} from "@/app/(admin)/dcps/series/[id]/characters/sort-list-item";

import { useCharactersInSeries } from "./use-characters";

import type { Edge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";

// eslint-disable-next-line import/order -- ignore this line
import { reorder } from "@atlaskit/pragmatic-drag-and-drop/reorder";
// eslint-disable-next-line import/order -- ignore this line
import { getReorderDestinationIndex } from "@atlaskit/pragmatic-drag-and-drop-hitbox/util/get-reorder-destination-index";

// eslint-disable-next-line import/order -- ignore this line
import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";

import type { AccessPolicyListResult } from "@haivivi/pal-sdk-ts-fetch";

export type ItemPosition = "first" | "last" | "middle" | "only";
function getItemPosition({
  index,
  items,
}: {
  index: number;
  items: AccessPolicyListResult[];
}): ItemPosition {
  if (items.length === 1) {
    return "only";
  }

  if (index === 0) {
    return "first";
  }

  if (index === items.length - 1) {
    return "last";
  }

  return "middle";
}
export function SortList() {
  const { sortList: items, setSortList } = useCharactersInSeries();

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
        // If there would be no change, we skip the update
        return;
      }

      setSortList((preItems) =>
        reorder({
          list: preItems,
          startIndex,
          finishIndex,
        }),
      );
    },
    [setSortList],
  );

  useEffect(
    () =>
      monitorForElements({
        canMonitor({ source }) {
          return isItemData(source.data);
        },
        onDrop({ location, source }) {
          const target = location.current.dropTargets[0];
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里 target 和 source 可能是 undefind
          if (!target || !source) {
            return false;
          }
          const sourceData = source.data;
          const targetData = target.data;

          const startIndex = items.findIndex(
            (item) => item.id === sourceData.itemId,
          );
          const finishIndex = items.findIndex(
            (item) => item.id === targetData.itemId,
          );
          if (startIndex !== -1 && finishIndex !== -1) {
            setSortList(
              reorder({
                list: items,
                startIndex,
                finishIndex,
              }),
            );
          }
        },
      }),
    [items, setSortList],
  );

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2 overflow-auto px-3 pt-1">
      {items.map((item, index) => (
        <SortListItem
          index={index}
          item={item}
          key={`${index + 1}`}
          position={getItemPosition({
            index,
            items,
          })}
          reorderItem={reorderItem}
          total={items.length}
        />
      ))}
    </div>
  );
}
