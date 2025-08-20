"use client";

import { Plus } from "lucide-react";
import { type Control, useFieldArray } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormRadioGroup } from "@/components/forms/radio-group";
import { FormTextarea } from "@/components/forms/textarea";
import { Button } from "@/components/ui/button";
import { appActionTypeUiList, FormLanguageSelect } from "@/features/message";

import { CreateMessageSchemaType } from "./schema";

interface MessageContentSectionProps {
  control: Control<CreateMessageSchemaType>;
}

export function MessageContentSection({ control }: MessageContentSectionProps) {
  const { fields } = useFieldArray({
    control,
    name: "channelConfig",
  });

  return (
    <>
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="border-border flex w-full flex-col items-stretch justify-start gap-3 self-stretch rounded border p-5"
        >
          <FormLanguageSelect
            label="语言"
            name={`channelConfig.${index}.language`}
            control={control}
            searchAble={true}
            classNames="h-9 border-border border-[0.5px] py-2 text-sm"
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
            rows={4}
            className="border-border focus-visible:border-border rounded border-[0.5px] shadow-none focus-visible:ring-0"
          />
          <FormNumberInput
            label="角标数"
            placeholder="请输入"
            name={`channelConfig.${index}.badge`}
            control={control}
            min={0}
            classNames={{
              wrapper: "border-[0.5px] border-border shadow-none",
              input:
                "border-0 focus-visible:border-0 focus-visible:ring-0 shadow-none text-sm",
            }}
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
      >
        <Plus className="size-4" />
        <span className="text-foreground text-xs font-medium">新的语言</span>
      </Button>
    </>
  );
}
