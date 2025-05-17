"use client";

import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { Check, Loader2, Plus } from "@repo/ui/icons";
import React, { useEffect } from "react";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { permissions } from "@/lib/route";

import { AdInputItem, isFieldData } from "./ad-input-item";
import { useEditPortalAd } from "./use-edit-ad";

export function EditPortalAd() {
  const { fields, onSubmit, isLoading, control, prepend, remove, move } =
    useEditPortalAd();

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
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="!grid-cols-1 !gap-1">
              <PermissionGuard
                requiredPermissions={[permissions.portalWebsiteConfig.create]}
              >
                <FormItem className="flex items-center gap-2">
                  <Button
                    className="!justify-start gap-3 !pl-0 text-base !no-underline"
                    color="ghost"
                    data-cy="ad-add"
                    onClick={() => {
                      prepend({ image: "" });
                    }}
                    size="sm"
                    variant="link"
                  >
                    <Plus size={16} />
                    新增图片
                  </Button>
                  <span className="text-[12px] text-black/35">
                    建议图片尺寸：1280*400
                  </span>
                </FormItem>
              </PermissionGuard>

              <div
                className="flex flex-col gap-2"
                data-cy="ad-edit-image-container"
              >
                {fields.map((field, index) => (
                  <FormItem className="lg:col-span-1" key={field.id}>
                    <AdInputItem
                      control={control}
                      field={field}
                      index={index}
                      remove={remove}
                    />
                  </FormItem>
                ))}
              </div>
            </FormContainer>
            <FormAction className="justify-start">
              <Button
                className="min-w-[200px] md:w-[350px]"
                color="primary"
                data-cy="ad-save"
                disabled={isLoading}
                size="sm"
                type="submit"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Check size={18} />
                )}
                保存
              </Button>
            </FormAction>
          </FormLayout>
        </form>
      </CardContent>
    </Card>
  );
}
