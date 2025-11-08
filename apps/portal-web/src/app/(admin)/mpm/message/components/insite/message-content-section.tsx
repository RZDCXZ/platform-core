"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Plus, X } from "lucide-react";
import { type Control, useFieldArray, useWatch } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { FormMarkdownEditor } from "@/components/forms/markdown-editor";
import { FormRadioGroup } from "@/components/forms/radio-group";
import { FormTextarea } from "@/components/forms/textarea";
import { Button } from "@/components/ui/button";
import { appActionTypeUiList, FormLanguageSelect } from "@/features/push/message";

import type { CreateInsiteMessageSchemaType } from "./schema";

interface InsiteMessageContentSectionProps {
  control: Control<CreateInsiteMessageSchemaType>;
}

export function InsiteMessageContentSection({
  control,
}: InsiteMessageContentSectionProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "channelConfig",
  });

  const channelConfigs = useWatch({
    control,
    name: "channelConfig",
  });

  const handleAddLanguage = () => {
    append({
      channelType: "INSITE",
      language: "",
      title: "",
      content: "",
      html: "",
      markdown: "",
      action: undefined,
      actionContent: "",
    });
  };

  const handleRemoveLanguage = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const getExcludedLanguages = (currentIndex: number) => {
    if (!channelConfigs) return [];
    return channelConfigs
      .map((config) => config?.language)
      .filter((lang, index) => lang && index !== currentIndex);
  };

  return (
    <>
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="border-border relative flex w-full flex-col items-stretch justify-start gap-3 self-stretch rounded border p-5"
        >
          {fields.length > 1 && (
            <button
              type="button"
              onClick={() => handleRemoveLanguage(index)}
              className="border-foreground bg-background text-foreground absolute -right-1 -top-1 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border"
              title="删除语言配置"
            >
              <X className="h-3 w-3" />
            </button>
          )}
          <FormLanguageSelect
            label="语言"
            name={`channelConfig.${index}.language`}
            control={control}
            searchAble={true}
            classNames="h-9 border-border border-[0.5px] py-2 text-sm"
            excludeValues={getExcludedLanguages(index)}
          />
          <FormInput
            label="标题"
            placeholder="请输入"
            name={`channelConfig.${index}.title`}
            control={control}
            classNames={{
              input: "text-sm",
            }}
          />
          <FormTextarea
            label="内容"
            placeholder="请输入"
            name={`channelConfig.${index}.content`}
            control={control}
            rows={5}
            className="border-border focus-visible:border-border field-sizing-fixed! min-h-0! block! resize-none overflow-y-auto rounded border-[0.5px] shadow-none focus-visible:ring-0"
          />
          <FormTextarea
            label="HTML内容"
            placeholder="请输入"
            name={`channelConfig.${index}.html`}
            control={control}
            rows={5}
            className="border-border focus-visible:border-border field-sizing-fixed! min-h-0! block! resize-none overflow-y-auto rounded border-[0.5px] shadow-none focus-visible:ring-0"
          />
          <FormMarkdownEditor
            label="Markdown格式"
            placeholder="请输入内容（支持markdown语法）"
            name={`channelConfig.${index}.markdown`}
            control={control}
            showToolbar={true}
            height={200}
            uploadDir={uploadPaths.message.insite.file()}
            className="border-border focus-visible:border-border rounded border-[0.5px]"
          />
          <FormRadioGroup
            label="动作"
            name={`channelConfig.${index}.action`}
            control={control}
            items={appActionTypeUiList.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
          />
          <FormInput
            label="动作内容"
            placeholder="请输入"
            name={`channelConfig.${index}.actionContent`}
            control={control}
            classNames={{
              input: "text-sm",
            }}
          />
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit gap-1.5 rounded bg-transparent"
        onClick={handleAddLanguage}
      >
        <Plus className="size-4" />
        <span className="text-foreground text-xs font-medium">新的语言</span>
      </Button>
    </>
  );
}
