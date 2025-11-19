"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { getTriggerAction } from "@/app/(admin)/dce/action";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FileThumbnail } from "@/components/file-viewer";
import { FormInput } from "@/components/forms/input";
import { FormRadioGroup } from "@/components/forms/radio-group";
import { FormUploader } from "@/components/forms/upload";
import { Spin } from "@/components/loading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
// import { FormUploadWithResource } from "@/components/upload-with-resource";
import {
  MediaAssetsEdit,
  MediaAssetsView,
} from "@/components/upload-with-resource/media-assets-edit-cell";
import { FileTypeAlias } from "@/components/uploader/types";
import { PresetLabelKey } from "@/features/resource-label";
import {
  toTriggerWebsiteTypeLabel,
  triggerWebsiteTypeUiList,
  type Trigger,
  type TriggerWebsiteSettings,
} from "@/features/trigger";
import { cn } from "@/lib/utils";

import {
  triggerMediaAssetsSchema,
  triggerWebsiteSettingsSchema,
  type TriggerWebsiteSettingsSchemaType,
} from "./schema";

interface TriggerWebsiteSettingModalProps {
  trigger: Trigger | null;
  mode: "view" | "edit";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (params: {
    id: Trigger["id"];
    setting: TriggerWebsiteSettings;
  }) => Promise<void>;
}

export function TriggerWebsiteSettingModal({
  trigger,
  mode,
  open,
  onOpenChange,
  onUpdate,
}: TriggerWebsiteSettingModalProps) {
  const [setting, setSetting] = useState<TriggerWebsiteSettings | undefined>(
    undefined,
  );
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (trigger && open) {
      setLoading(true);
      getTriggerAction(trigger.id).then((res) => {
        setSetting(res.data?.websiteSettings);
        setLoading(false);
      });
    }
  }, [trigger, open]);

  const mediaAssets = [
    {
      label: "头像",
      field: "character",
      mediaAssets: setting?.h200?.character || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H200_CHARACTER],
      dir: uploadPaths.trigger.h200.mediaAsset.character(trigger?.id || ""),
    },
    {
      label: "签名",
      field: "signature",
      mediaAssets: setting?.h200?.signature || {},
      presetLabelKeys: [PresetLabelKey.TRIGGER_H200_SIGNATURE],
      dir: uploadPaths.trigger.h200.mediaAsset.signature(trigger?.id || ""),
    },
  ];

  const {
    control: assetsControl,
    setValue: setAssetsValue,
    getValues: getAssetsValue,
    reset: resetAssets,
  } = useForm({
    resolver: zodResolver(triggerMediaAssetsSchema),
    defaultValues: {
      character: setting?.h200?.character || {},
      signature: setting?.h200?.signature || {},
    },
  });

  // const [formKey, setFormKey] = useState(0);
  const form = useForm<TriggerWebsiteSettingsSchemaType>({
    resolver: zodResolver(triggerWebsiteSettingsSchema),
    defaultValues: {
      type: setting?.type ?? "H200",
      h200: {
        audioUrl: setting?.h200?.audioUrl,
        buyLink: setting?.h200?.buyLink,
      },
      redirectTo: setting?.redirectTo ?? "",
    },
  });

  const { control, handleSubmit, reset, watch } = form;

  // 当设置数据加载后重置表单
  useEffect(() => {
    if (setting) {
      reset({
        type: setting.type ?? "H200",
        h200: {
          audioUrl: setting.h200?.audioUrl,
          buyLink: setting.h200?.buyLink,
        },
        redirectTo: setting.redirectTo ?? "",
      });
      resetAssets({
        character: setting.h200?.character || {},
        signature: setting.h200?.signature || {},
      });
      // setFormKey((k) => k + 1);
    }
  }, [setting, reset, resetAssets]);

  const handleUpdate = handleSubmit(async (data) => {
    if (!trigger) return false;

    setSubmitting(true);
    try {
      const assetsValues = getAssetsValue();
      const h200 =
        data.type === "H200" && data.h200
          ? {
              ...data.h200,
              ...assetsValues,
              audioUrl: data.h200.audioUrl || undefined,
              buyLink: data.h200.buyLink || undefined,
            }
          : undefined;
      const redirectTo = data.type === "REDIRECT" ? data.redirectTo : "";
      const dto: TriggerWebsiteSettings = {
        type: data.type,
        h200,
        redirectTo,
      };
      await onUpdate({
        id: trigger.id,
        setting: dto,
      });
      onOpenChange(false);
      return true;
    } catch (error) {
      console.error("Failed to update trigger website setting:", error);
      return false;
    } finally {
      setSubmitting(false);
    }
  });

  const renderViewContent = () =>
    !setting ? (
      <span className="text-muted-foreground flex h-full w-full items-center justify-center text-sm leading-5">
        暂无数据
      </span>
    ) : (
      <Description className="px-5 pb-3 pt-4">
        <DescriptionContent>
          <DescriptionItem label="打开网页">
            {toTriggerWebsiteTypeLabel(setting.type)}
          </DescriptionItem>
          {setting.type === "H200" ? (
            <>
              <MediaAssetsView mediaAssets={mediaAssets} />
              <DescriptionItem label="展示音频">
                {setting.h200?.audioUrl ? (
                  <FileThumbnail fileUrl={setting.h200.audioUrl} />
                ) : null}
              </DescriptionItem>
              <DescriptionItem label="购买链接">
                {setting.h200?.buyLink ?? "--"}
              </DescriptionItem>
            </>
          ) : (
            <DescriptionItem label="跳转链接">
              {setting.redirectTo ?? "--"}
            </DescriptionItem>
          )}
        </DescriptionContent>
      </Description>
    );

  const renderEditContent = () => (
    <div className="flex flex-col gap-6 p-5">
      <Form {...form}>
        <FormRadioGroup
          items={triggerWebsiteTypeUiList}
          label="打开网页"
          name="type"
          control={form.control}
        />
        {watch("type") === "H200" ? (
          <>
            <MediaAssetsEdit
              mediaAssets={mediaAssets}
              control={assetsControl}
              setValue={setAssetsValue}
              dir={uploadPaths.common.resource}
            />
            {/* <FormUploadWithResource
              accept="audio/*"
              key={`${formKey}-audio`}
              allowedResourceTypes={["audio"]}
              control={control}
              defaultFiles={
                setting?.h200?.audioUrl ? [setting.h200.audioUrl] : []
              }
              dir={uploadPaths.trigger.h200.audioUrl(trigger?.id || "")}
              listType="media"
              mode="media"
              name="h200.audioUrl"
              presetLabelKeys={[PresetLabelKey.TRIGGER_H200_AUDIO]}
              syncResource
              label="展示音频"
            /> */}
            <FormUploader
              accept={FileTypeAlias.AUDIO}
              control={control}
              name="h200.audioUrl"
              label="展示音频"
              enableResourcePicker
              syncResource
              upload={{ uploadDir: uploadPaths.trigger.h200.audioUrl(trigger?.id || "") }}
              resourcePickerConfig={{
                presetLabelKeys: [PresetLabelKey.TRIGGER_H200_AUDIO],
                allowedTypes: ["audio"],
              }}
            />
            <FormInput
              label="购买链接"
              name="h200.buyLink"
              control={form.control}
              placeholder="请输入"
            />
          </>
        ) : (
          <FormInput
            label="跳转链接"
            name="redirectTo"
            control={form.control}
            placeholder="请输入"
          />
        )}
      </Form>
    </div>
  );

  if (!trigger) return null;

  if (mode === "view") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className={cn(
            "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3 pt-4",
          )}
        >
          <DialogHeader className="gap-0">
            <DialogTitle
              className={cn(
                "border-border border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5",
              )}
            >
              查看触发弹出页内容 - {trigger.name}
            </DialogTitle>
          </DialogHeader>
          <DialogBody className="p-0">
            <Spin spinning={loading}>
              {renderViewContent()}
            </Spin>
          </DialogBody>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3 pt-4",
        )}
      >
        <DialogHeader className="gap-0">
          <DialogTitle
            className={cn(
              "border-border border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5",
            )}
          >
            编辑触发弹出页内容 - {trigger.name}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSubmitting(true);
            await new Promise<void>((resolve) => {
              setTimeout(async () => {
                await handleUpdate();
                resolve();
              }, 500);
            });
          }}
          className="contents"
        >
          <DialogBody className="p-0">
            <Spin spinning={loading}>
              {renderEditContent()}
            </Spin>
          </DialogBody>
          <DialogFooter className="border-border border-t-[0.5px] px-5 pt-3">
            <Button
              size="sm"
              type="submit"
              className="gap-[6px] rounded-lg"
              disabled={submitting || loading}
            >
              {submitting ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={16} />
              )}
              确定
            </Button>
            <DialogClose asChild>
              <Button
                size="sm"
                variant="outline"
                className="gap-[6px] rounded-lg"
              >
                <X size={16} />
                取消
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
