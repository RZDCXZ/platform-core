"use client";

import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  attachClosestEdge,
  type Edge,
  extractClosestEdge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { Button } from "@repo/ui/button";
import { FormUpload } from "@repo/ui/forms";
import { Grid, X } from "@repo/ui/icons";
import { useEffect, useRef, useState } from "react";
import invariant from "tiny-invariant";

import { PermissionGuard } from "@/components/permission-guard";
import { permissions } from "@/lib/route";

import { DropIndicator } from "./drop-indicator";

import type { formSchema } from "./schema";
import type { HTMLAttributes } from "react";
import type { Control, UseFieldArrayRemove } from "react-hook-form";
import type { z } from "zod";

// 直接推断 ImageField 类型
type ImageField = z.infer<typeof formSchema>["items"][number] & { id: string };

export interface AdInputItemProps {
  index: number;
  field: ImageField;
  remove: UseFieldArrayRemove;
  control: Control<{ items: { image: string }[] }>;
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

const stateStyles: {
  [Key in ItemState["type"]]?: HTMLAttributes<HTMLDivElement>["className"];
} = {
  "is-dragging": "opacity-40",
};

const idle: ItemState = { type: "idle" };

const fileDataKey = Symbol("field");

export interface TFieldData extends Record<string | symbol, unknown> {
  [fileDataKey]: true;
  fieldId: ImageField["id"];
}

export function getFieldData(field: ImageField): TFieldData {
  return {
    [fileDataKey]: true,
    fieldId: field.id,
  };
}

export function isFieldData(
  data: Record<string | symbol, unknown>,
): data is TFieldData {
  return data[fileDataKey] === true;
}

export function AdInputItem({
  index,
  field,
  remove,
  control,
}: AdInputItemProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<ItemState>(idle);
  useEffect(() => {
    const element = ref.current;
    invariant(element);
    return combine(
      draggable({
        element,
        getInitialData() {
          return getFieldData(field);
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
          return isFieldData(source.data);
        },
        getData({ input }) {
          const data = getFieldData(field);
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
  }, [field]);

  return (
    <div className="relative">
      <div
        // Adding data-attribute as a way to query for this for our post drop flash
        className={`relative flex items-center justify-start gap-3 hover:cursor-grab hover:bg-slate-100 lg:w-1/3 ${
          stateStyles[state.type] ?? ""
        }`}
        data-field-id={field.id}
        ref={ref}
      >
        <Button
          aria-label="drag"
          className="text-base-content/70"
          color="ghost"
          shape="square"
          size="sm"
        >
          <Grid size={16} />
        </Button>
        <div className="form-control grow">
          <FormUpload
            accept="image/*"
            control={control}
            defaultFiles={field.image ? [field.image] : []}
            dir="portal/settings"
            listType="media"
            mode="media"
            name={`items.${index}.image`}
            uploadInputClassName="!w-[640px] !h-[200px]"
            uploadItemClassName="!w-[640px] !h-[200px]"
          />
        </div>
        <PermissionGuard
          requiredPermissions={[permissions.portalWebsiteConfig.delete]}
        >
          <Button
            aria-label="Delete image"
            className="!text-error/70 hover:!bg-error/20"
            color="ghost"
            data-cy="ad-remove"
            onClick={() => {
              remove(index);
            }}
            shape="square"
            size="sm"
          >
            <X size={16} />
          </Button>
        </PermissionGuard>
      </div>
      {state.type === "is-dragging-over" && state.closestEdge ? (
        <DropIndicator edge={state.closestEdge} gap="8px" />
      ) : null}
    </div>
  );
}
