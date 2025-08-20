"use client";

import { CircleMinus, Plus } from "lucide-react";
import { useState } from "react";
import { type Control, useWatch } from "react-hook-form";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDateTimePicker } from "@/components/forms/date-picker";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { recipientUiList } from "@/features/message";

import { CreateMessageSchemaType } from "./schema";

interface MessageBasicSectionProps {
  control: Control<CreateMessageSchemaType>;
}

export function MessageBasicSection({ control }: MessageBasicSectionProps) {
  const [showScheduledAt, setShowScheduledAt] = useState(false);

  // 监听已创建的标签
  const currentTags = useWatch({
    control,
    name: "tags",
    defaultValue: [],
  });

  // 将已有标签转换为选项格式
  const tagOptions = (currentTags || []).map((tag: string) => ({
    value: tag,
    label: tag,
  }));

  return (
    <>
      <FormInput
        label="消息标题"
        placeholder="请输入"
        name="title"
        control={control}
        classNames={{
          input: "text-sm",
        }}
      />
      <FormCombobox
        label="消息标签"
        placeholder="请输入，用回车来创建标签"
        name="tags"
        control={control}
        options={tagOptions}
        multiple={true}
        createAble={true}
        searchAble={true}
        allowClear={true}
        classNames="h-9 border-border border-[0.5px] py-2 text-sm"
      />
      <FormDateTimePicker
        label="过期时间"
        placeholder="请选择"
        name="expiresAt"
        control={control}
      />
      <FormCombobox
        label="收件人"
        placeholder="请选择"
        name="recipient"
        control={control}
        options={recipientUiList.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        classNames="h-9 border-border border-[0.5px] py-2 text-sm"
      />
      {!showScheduledAt ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit gap-1.5 rounded bg-transparent"
          onClick={() => setShowScheduledAt(true)}
        >
          <Plus className="size-4" />
          <span className="text-foreground text-xs font-medium">
            计划发送时间
          </span>
        </Button>
      ) : (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-foreground/60 text-sm font-normal leading-5">
              计划发送时间
            </span>
            <button
              type="button"
              onClick={() => setShowScheduledAt(false)}
              className="text-foreground/60 hover:text-foreground/80 cursor-pointer transition-colors"
            >
              <CircleMinus className="h-4 w-4" />
            </button>
          </div>
          <FormDateTimePicker
            name="scheduledAt"
            control={control}
            placeholder="请选择"
          />
        </div>
      )}
    </>
  );
}
