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
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { GripVertical, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import invariant from "tiny-invariant";

import { FormUploader } from "@/components/forms/upload";
import { PermissionGuard } from "@/components/permission-guard";
// import { FormUploadWithResource } from "@/components/upload-with-resource/form-upload-with-resource";
import { FileTypeAlias } from "@/components/uploader/types";
import { PresetLabelKey } from "@/features/resource-label";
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

const stateStyles: Partial<
  Record<ItemState["type"], HTMLAttributes<HTMLDivElement>["className"]>
> = {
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
        className={`relative flex justify-start gap-3 hover:cursor-grab lg:w-1/3 ${
          stateStyles[state.type] ?? ""
        }`}
        data-field-id={field.id}
        ref={ref}
      >
        <div className="flex h-[150px] items-center">
          <GripVertical size={20} />
        </div>
        <div>
          {/* <FormUploadWithResource
            accept="image/*"
            control={control}
            defaultFiles={field.image ? [field.image] : []}
            dir={uploadPaths.portalWebsiteConfig.ad.image}
            listType="media"
            mode="media"
            name={`items.${index}.image`}
            syncResource
            presetLabelKeys={[PresetLabelKey.PORTAL_AD_IMAGE]}
            showResourceSelect={false}
            uploadInputClassName="w-[480px] h-[150px] rounded bg-[#1E23281A] border-0 "
            uploadItemClassName="w-[480px] h-[150px] rounded border-0"
            uploadItemPreviewClassName="rounded"
          /> */}
          <FormUploader
            accept={FileTypeAlias.IMAGE}
            control={control}
            name={`items.${index}.image`}
            layout={{
              listConfigs: {
                fileItemMedia: {
                  className: "w-[480px] h-[150px]",
                  borderStyle: "none",
                },
                fileListMedia: {
                  columns: 1,
                }
              },
              selectorConfigs: {
                media: {
                  className: "w-[480px] h-[150px]",
                  borderStyle: "none",
                }
              }
            }}
            syncResource
            upload={{ uploadDir: uploadPaths.portalWebsiteConfig.ad.image }}
            resourcePickerConfig={{
              presetLabelKeys: [PresetLabelKey.PORTAL_AD_IMAGE],
            }}
          />
        </div>
        <PermissionGuard
          requiredPermissions={[permissions.portalWebsiteConfig.delete]}
        >
          <div className="flex h-[150px] items-center">
            <Trash2
              size={20}
              className="text-[#F31260]"
              onClick={() => {
                remove(index);
              }}
            />
          </div>
        </PermissionGuard>
      </div>
      {state.type === "is-dragging-over" && state.closestEdge ? (
        <DropIndicator edge={state.closestEdge} gap="8px" />
      ) : null}
    </div>
  );
}
