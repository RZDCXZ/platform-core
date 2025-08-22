"use client";

// eslint-disable-next-line import/order -- ignore next line
import {
  attachClosestEdge,
  extractClosestEdge,
  type Edge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
  ElementDropTargetEventBasePayload,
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
import type { AccessPolicyListResult } from "@/features/access-policy";

import type { ItemPosition } from "./sort-list";

interface SortListItemProps {
  index: number;
  item: AccessPolicyListResult & { index: number };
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

export function getItemData(
  data: AccessPolicyListResult & { index: number },
): TItemData {
  return {
    [itemDataKey]: true,
    itemId: data.id,
    index: data.index,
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

    function onChange({ source, self }: ElementDropTargetEventBasePayload) {
      const closestEdge = extractClosestEdge(self.data);
      const sourceIndex = Number(source.data.index);

      invariant(typeof sourceIndex === "number");

      const isItemBeforeSource = index < sourceIndex;
      const isItemAfterSource = index > sourceIndex;

      const isDropIndicatorHidden =
        (isItemBeforeSource && closestEdge === "bottom") ||
        (isItemAfterSource && closestEdge === "top");

      if (isDropIndicatorHidden) {
        setState({
          type: "idle",
        });
        return;
      }

      setState({
        type: "is-dragging-over",
        closestEdge,
      });
    }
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
        onDragEnter: onChange,
        onDrag: onChange,
        onDragLeave() {
          setState(idle);
        },
        onDrop() {
          setState(idle);
        },
      }),
    );
  }, [item, index]);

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
        <DropIndicator edge={state.closestEdge} gap="0px" />
      ) : null}
    </div>
  );
}
