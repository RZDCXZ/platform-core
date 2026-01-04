"use client";

import { CircleMinus, Plus } from "lucide-react";
import { useCallback, useState } from "react";
import {
  type Control,
  type FieldValues,
  type Path,
  useFormContext,
} from "react-hook-form";

import { CreateDigitalContentDialog } from "@/app/(admin)/mpm/message/components/create-digital-content-dialog";
import { DigitalContentList } from "@/app/(admin)/mpm/message/components/digital-content-list";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDatePicker } from "@/components/forms/date-picker";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { getCharacter } from "@/features/character/service";
import { getChatTopic } from "@/features/chat-topics/service";
import {
  recipientUiList,
  FormMessageTagSelect,
  type DigitalContentInfo,
} from "@/features/push/message";

import type { MessageBasicSchemaType } from "./schema";

interface MessageBasicSectionProps<
  TFieldValues extends FieldValues & MessageBasicSchemaType,
> {
  control: Control<TFieldValues>;
  initialScheduledAt?: boolean;
  projectId?: string;
  initialDigitalContentInfos?: DigitalContentInfo[];
}

export function MessageBasicSection<
  TFieldValues extends FieldValues & MessageBasicSchemaType,
>({
  control,
  initialScheduledAt,
  projectId,
  initialDigitalContentInfos,
}: MessageBasicSectionProps<TFieldValues>) {
  const [showScheduledAt, setShowScheduledAt] = useState(
    initialScheduledAt || false,
  );

  const { resetField, setValue } = useFormContext<TFieldValues>();

  const [digitalContentInfos, setDigitalContentInfos] = useState<
    DigitalContentInfo[]
  >(initialDigitalContentInfos || []);
  const [showCreateDigitalContentDialog, setShowCreateDigitalContentDialog] =
    useState(false);

  // 更新表单字段
  const updateFormDigitalContents = useCallback(
    (infos: DigitalContentInfo[]) => {
      const digitalContents = infos.map((info) => ({
        type: info.type,
        resource: info.resource,
      }));
      setValue(
        "digitalContents" as Path<TFieldValues>,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- set value
        digitalContents as any,
        {
          shouldValidate: false,
        },
      );
    },
    [setValue],
  );

  // 创建数字内容
  const handleCreateDigitalContent = useCallback(
    async (data: { type: "CHARACTOR" | "CHAT_TOPIC"; resource: string }) => {
      try {
        const newInfo: DigitalContentInfo = {
          type: data.type,
          resource: data.resource,
        };

        // 获取详细信息
        if (data.type === "CHARACTOR") {
          newInfo.character = await getCharacter(data.resource);
        } else if (data.type === "CHAT_TOPIC") {
          newInfo.chatTopic = await getChatTopic(data.resource);
        }

        setDigitalContentInfos((prev) => {
          const newInfos = [...prev, newInfo];
          updateFormDigitalContents(newInfos);
          return newInfos;
        });
      } catch (error) {
        console.error(error);
      }
    },
    [updateFormDigitalContents],
  );

  // 删除单个数字内容
  const handleDeleteDigitalContent = useCallback(
    (index: number) => {
      setDigitalContentInfos((prev) => {
        if (index < 0 || index >= prev.length) {
          return prev;
        }
        const newInfos = prev.filter((_, i) => i !== index);
        updateFormDigitalContents(newInfos);
        return newInfos;
      });
    },
    [updateFormDigitalContents],
  );

  // 清空所有数字内容
  const handleClearAllDigitalContents = useCallback(() => {
    setDigitalContentInfos([]);
    updateFormDigitalContents([]);
  }, [updateFormDigitalContents]);

  return (
    <>
      <FormInput
        label="消息标题"
        placeholder="请输入"
        name={"title" as Path<TFieldValues>}
        control={control}
        classNames={{
          input: "text-sm",
        }}
      />
      <FormMessageTagSelect
        label="消息标签"
        name={"tags" as Path<TFieldValues>}
        control={control}
        projectId={projectId}
        maxTagCount={999}
        classNames="min-h-9 border-border border-[0.5px] py-2 text-sm"
      />
      <FormDatePicker
        label="过期时间"
        placeholder="请选择"
        name={"expiresAt" as Path<TFieldValues>}
        control={control}
        allowClear={true}
        showTime={true}
        classNames={{
          wrapper: "h-9 border-border border-[0.5px] py-2 text-sm",
        }}
      />
      <FormCombobox
        label="收件人"
        placeholder="请选择"
        name={"recipient" as Path<TFieldValues>}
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
              onClick={() => {
                setShowScheduledAt(false);
                resetField("scheduledAt" as Path<TFieldValues>, {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- clear
                  defaultValue: null as any,
                });
              }}
              className="text-foreground/60 hover:text-foreground/80 cursor-pointer transition-colors"
            >
              <CircleMinus className="h-4 w-4" />
            </button>
          </div>
          <FormDatePicker
            name={"scheduledAt" as Path<TFieldValues>}
            control={control}
            placeholder="请选择"
            allowClear={true}
            showTime={true}
          />
        </div>
      )}
      <div>
        {digitalContentInfos && digitalContentInfos.length > 0 && (
          <>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-foreground/60 text-sm font-normal leading-5">
                数字内容
              </span>
              <button
                type="button"
                onClick={handleClearAllDigitalContents}
                className="text-foreground/60 hover:text-foreground/80 cursor-pointer transition-colors"
              >
                <CircleMinus className="h-4 w-4" />
              </button>
            </div>
            <DigitalContentList
              digitalContentInfos={digitalContentInfos}
              onDelete={handleDeleteDigitalContent}
            />
          </>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit gap-1.5 rounded bg-transparent"
          onClick={() => setShowCreateDigitalContentDialog(true)}
        >
          <Plus className="size-4" />
          <span className="text-foreground text-xs font-medium">数字内容</span>
        </Button>
      </div>
      <CreateDigitalContentDialog
        open={showCreateDigitalContentDialog}
        onOpenChange={setShowCreateDigitalContentDialog}
        onConfirm={handleCreateDigitalContent}
        digitalContentInfos={digitalContentInfos}
      />
    </>
  );
}
