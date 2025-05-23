"use client";

import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { Loader2, Plus, Save, X } from "lucide-react";
import React, { useEffect } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { permissions } from "@/lib/route";

import { AdInputItem, isFieldData } from "./ad-input-item";
import { useEditPortalAd } from "./use-edit-ad";

export function EditPortalAd() {
  const {
    form,
    fields,
    onSubmit,
    isLoading,
    control,
    prepend,
    remove,
    move,
    handleCancel,
  } = useEditPortalAd();

  useEffect(
    () =>
      monitorForElements({
        canMonitor({ source }) {
          return isFieldData(source.data);
        },
        onDrop({ location, source }) {
          const target = location.current.dropTargets[0];
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里 target 和 source 可能是 undefind
          if (!target || !source) {
            return false;
          }
          const sourceData = source.data;
          const targetData = target.data;

          const indexOfSource = fields.findIndex(
            (field) => field.id === sourceData.fieldId,
          );
          const indexOfTarget = fields.findIndex(
            (field) => field.id === targetData.fieldId,
          );
          if (indexOfSource !== -1 && indexOfTarget !== -1) {
            move(indexOfSource, indexOfTarget);
          }
        },
      }),
    [fields, move],
  );

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="min-w-[580px] rounded border-[0.5px] p-5">
          <CardContent className="flex flex-col gap-4 p-0">
            <PermissionGuard
              requiredPermissions={[permissions.portalWebsiteConfig.create]}
            >
              <div className="flex items-center gap-3">
                <Button
                  className="bg-sidebar-background justify-start gap-1.5 rounded pl-0 text-xs"
                  data-cy="ad-add"
                  onClick={() => {
                    prepend({ image: "" });
                  }}
                  size="sm"
                  variant="outline"
                >
                  <Plus size={16} />
                  新增广告图片
                </Button>
                <span className="text-foreground/40 text-xs">
                  建议尺寸1280x400像素
                </span>
              </div>
            </PermissionGuard>

            <div
              className="flex flex-col gap-5"
              data-cy="ad-edit-image-container"
            >
              {fields.map((field, index) => (
                <AdInputItem
                  key={field.id}
                  control={control}
                  field={field}
                  index={index}
                  remove={remove}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex min-w-[580px] justify-end gap-3">
          <Button
            className="h-[32px] w-[70px] rounded text-xs"
            color="primary"
            data-cy="ad-save"
            disabled={isLoading}
            size="sm"
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={12} />
            ) : (
              <Save size={12} />
            )}
            保存
          </Button>
          <Button
            className="h-[32px] w-[70px] rounded text-xs"
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
          >
            <X size={12} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}
