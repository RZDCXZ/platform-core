"use client";

import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
  ElementDropTargetEventBasePayload,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  attachClosestEdge,
  extractClosestEdge,
  type Edge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { GripVertical } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import invariant from "tiny-invariant";

import { DropIndicator } from "@/app/(admin)/portal-website-config/ad/edit/drop-indicator";

interface SortListItemProps<T> {
  index: number;
  item: T & { index: number };
  isSelected: boolean;
  onSelect: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  reorderItem: (args: {
    startIndex: number;
    indexOfTarget: number;
    closestEdgeOfTarget: Edge | null;
  }) => void;
  renderItem?: (item: T, index: number) => ReactNode;
  dragId?: string;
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
  itemId: string;
  dragId?: string;
  shouldShowIndicator?: boolean;
}

export function getItemData<T>(
  data: T & { index: number },
  dragId?: string,
  shouldShowIndicator?: boolean,
): TItemData {
  return {
    [itemDataKey]: true,
    itemId: data.index.toString(),
    index: data.index,
    dragId,
    shouldShowIndicator,
  };
}

export function isItemData(
  data: Record<string | symbol, unknown>,
): data is TItemData {
  return data[itemDataKey] === true;
}

export function SortListItem<T>({
  index,
  item,
  isSelected,
  onSelect,
  renderItem,
  dragId,
  disabled = false,
}: SortListItemProps<T>) {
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
        (isItemBeforeSource && closestEdge === "right") ||
        (isItemAfterSource && closestEdge === "left");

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
          return getItemData(item, dragId);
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
          if (disabled) return false;
          // not allowing dropping on yourself
          if (source.element === element) {
            return false;
          }
          return (
            isItemData(source.data) &&
            (source.data as TItemData).dragId === dragId
          );
        },
        getData({ input, source }) {
          const sourceIndex = Number(source.data?.index);
          const isItemBeforeSource = index < sourceIndex;
          const isItemAfterSource = index > sourceIndex;

          const shouldShowIndicator = !(
            (isItemBeforeSource &&
              extractClosestEdge(
                attachClosestEdge(
                  {},
                  { element, input, allowedEdges: ["left", "right"] },
                ),
              ) === "right") ||
            (isItemAfterSource &&
              extractClosestEdge(
                attachClosestEdge(
                  {},
                  { element, input, allowedEdges: ["left", "right"] },
                ),
              ) === "left")
          );

          const data = getItemData(item, dragId, shouldShowIndicator);
          return attachClosestEdge(data, {
            element,
            input,
            allowedEdges: ["left", "right"],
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
  }, [item, index, dragId, disabled]);

  return (
    <div className="relative">
      <div
        className={`group relative ${stateStyles[state.type] ?? ""} ${
          isSelected ? "bg-sidebar-accent" : ""
        }`}
        ref={ref}
      >
        {/* 拖拽手柄 */}
        {!disabled && (
          <div
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 cursor-grab opacity-0 transition-opacity group-hover:opacity-100"
            ref={dragHandleRef}
          >
            <GripVertical size={16} className="text-white" />
          </div>
        )}
        <div className="cursor-pointer" onClick={onSelect}>
          {renderItem && renderItem(item, index)}
        </div>
      </div>
      {state.type === "is-dragging-over" && state.closestEdge ? (
        <div
          className={`absolute -right-1 bottom-0 top-0 z-10 ${state.closestEdge === "left" ? "-left-1" : "left-full"}`}
        >
          <DropIndicator edge={state.closestEdge} gap="0px" />
        </div>
      ) : null}
    </div>
  );
}
