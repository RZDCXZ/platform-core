"use client";

// eslint-disable-next-line import/order -- ignore this line
import {
  attachClosestEdge,
  extractClosestEdge,
  type Edge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { ArrowDownToLine, ArrowUpToLine, GripVertical } from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from "react";
import invariant from "tiny-invariant";

import { DropIndicator } from "@/app/(admin)/portal-website-config/ad/edit/drop-indicator";

// eslint-disable-next-line import/order -- disable rule for next line
import type { AccessPolicyListResult } from "@haivivi/pal-sdk-ts-fetch";
import type { ItemPosition } from "./sort-list";

interface SortListItemProps {
  index: number;
  item: AccessPolicyListResult;
  position: ItemPosition;
  total: number;
  reorderItem: (args: {
    startIndex: number;
    indexOfTarget: number;
    closestEdgeOfTarget: Edge | null;
  }) => void;
}

type ItemState =
  | {
      type: "idle";
    }
  | {
      type: "preview";
      container: HTMLElement;
    }
  | {
      type: "is-dragging";
    }
  | {
      type: "is-dragging-over";
      closestEdge: Edge | null;
    };

const stateStyles: Partial<
  Record<ItemState["type"], HTMLAttributes<HTMLDivElement>["className"]>
> = {
  "is-dragging": "opacity-40",
};

const idle: ItemState = { type: "idle" };

const itemDataKey = Symbol("item");

export interface TItemData extends Record<string | symbol, unknown> {
  [itemDataKey]: true;
  itemId: AccessPolicyListResult["id"];
}

export function getItemData(data: AccessPolicyListResult): TItemData {
  return {
    [itemDataKey]: true,
    itemId: data.id,
  };
}

export function isItemData(
  data: Record<string | symbol, unknown>,
): data is TItemData {
  return data[itemDataKey] === true;
}

function MoveIndicators({
  position,
  index,
  reorderItem,
  total,
}: {
  position: ItemPosition;
  index: number;
  total: number;
  reorderItem: (args: {
    startIndex: number;
    indexOfTarget: number;
    closestEdgeOfTarget: Edge | null;
  }) => void;
}) {
  const isMoveTopDisabled = position === "first" || position === "only";
  const isMoveBottomDisabled = position === "last" || position === "only";

  const moveTop = useCallback(() => {
    reorderItem({
      startIndex: index,
      indexOfTarget: 0,
      closestEdgeOfTarget: null,
    });
  }, [index, reorderItem]);

  const moveBottom = useCallback(() => {
    reorderItem({
      startIndex: index,
      indexOfTarget: total,
      closestEdgeOfTarget: null,
    });
  }, [index, reorderItem, total]);

  return (
    <div className="hidden items-center justify-center gap-2 group-hover:inline-flex">
      {!isMoveTopDisabled && (
        <ArrowUpToLine className="cursor-pointer" onClick={moveTop} size={24} />
      )}
      {!isMoveBottomDisabled && (
        <ArrowDownToLine
          className="cursor-pointer"
          onClick={moveBottom}
          size={24}
        />
      )}
    </div>
  );
}

export function SortListItem({
  index,
  item,
  reorderItem,
  position,
  total,
}: SortListItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragHandleRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ItemState>(idle);

  useEffect(() => {
    const element = ref.current;
    invariant(element);
    return combine(
      draggable({
        element,
        getInitialData() {
          return getItemData(item);
        },

        onDragStart() {
          setState({ type: "is-dragging" });
        },
        onDrop() {
          setState(idle);
        },
      }),
      dropTargetForElements({
        element,
        canDrop({ source }) {
          // not allowing dropping on yourself
          if (source.element === element) {
            return false;
          }
          return isItemData(source.data);
        },
        getData({ input }) {
          const data = getItemData(item);
          return attachClosestEdge(data, {
            element,
            input,
            allowedEdges: ["top", "bottom"],
          });
        },
        getIsSticky() {
          return true;
        },
        onDragEnter({ self }) {
          const closestEdge = extractClosestEdge(self.data);
          setState({
            type: "is-dragging-over",
            closestEdge,
          });
        },
        onDrag({ self }) {
          const closestEdge = extractClosestEdge(self.data);

          // Only need to update react state if nothing has changed.
          // Prevents re-rendering.
          setState((current) => {
            if (
              current.type === "is-dragging-over" &&
              current.closestEdge === closestEdge
            ) {
              return current;
            }
            return {
              type: "is-dragging-over",
              closestEdge,
            };
          });
        },
        onDragLeave() {
          setState(idle);
        },
        onDrop() {
          setState(idle);
        },
      }),
    );
  }, [item]);

  return (
    <div className="relative w-full">
      <div
        className={`group flex w-full items-center justify-between gap-6 rounded-md p-2 hover:bg-black/10 ${
          stateStyles[state.type] ?? ""
        }`}
        ref={ref}
      >
        <div className="shrink-0 cursor-grab" ref={dragHandleRef}>
          <GripVertical size={24} />
        </div>
        <div className="flex grow items-center justify-between">
          <div className="inline-flex items-center justify-center gap-2">
            <Image
              alt="avatar"
              height={24}
              src={item.chatTopic?.avatarUrl ?? ""}
              width={24}
            />
            <span className="text-sm leading-6">{item.chatTopic?.title}</span>
          </div>
          <MoveIndicators
            index={index}
            position={position}
            reorderItem={reorderItem}
            total={total}
          />
        </div>
      </div>
      {state.type === "is-dragging-over" && state.closestEdge ? (
        <DropIndicator edge={state.closestEdge} gap="2px" />
      ) : null}
    </div>
  );
}
