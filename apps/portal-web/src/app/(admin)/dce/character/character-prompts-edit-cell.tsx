"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {updateCharacterAction} from "@/app/(admin)/dce/character/action.ts";
import {
  EditableCellCustomForm,
  type TableType,
} from "@/components/data-table";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FormTextarea } from "@/components/forms/textarea";
import { Form } from "@/components/ui/form";
import { Character } from "@/features/character";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { cn } from "@/lib/utils.ts";

import {editCharacterPromptsSchema, EditCharacterPromptsSchemaType} from "./schema";

export function CharacterPromptsView({
  characterPrompts,
}: {
  characterPrompts?: Character["characterPrompts"];
}) {
  return (
    <Description>
      <DescriptionContent className="flex flex-col gap-6 p-5 max-h-[calc(90vh-240px)] overflow-y-auto">
        <DescriptionItem key="1" label="欢迎语提示词">
          <div className="whitespace-pre-line">
            {characterPrompts?.hello || "--"}
          </div>
        </DescriptionItem>
        <DescriptionItem key="2" label="F卡兑换成功提示词">
          <div className="whitespace-pre-line">
            {characterPrompts?.redeem || "--"}
          </div>
        </DescriptionItem>
        <DescriptionItem key="3" label="摇一摇唤醒提示词">
          <div className="whitespace-pre-line">
            {characterPrompts?.wakeUp || "--"}
          </div>
        </DescriptionItem>
        <DescriptionItem key="4" label="电量低提示词">
          <div className="whitespace-pre-line">
            {characterPrompts?.lowBattery || "--"}
          </div>
        </DescriptionItem>
      </DescriptionContent>
    </Description>
  );
}

export function CharacterPromptsEditCell({
  id,
  characterPrompts,
  row,
  table,
  title,
}: {
  id: Character["id"];
  characterPrompts?: Character["characterPrompts"];
  row?: { index: number };
  table?: TableType;
  title: string;
}) {
  const [formKey, setFormKey] = useState(0);
  const form = useForm<EditCharacterPromptsSchemaType>({
    resolver: zodResolver(editCharacterPromptsSchema),
    defaultValues: {
      hello: characterPrompts?.hello || "",
      redeem: characterPrompts?.redeem || "",
      wakeUp: characterPrompts?.wakeUp || "",
      lowBattery: characterPrompts?.lowBattery || "",
    },
  });
  const { reset, handleSubmit, formState } = form;
  const toaster = useToast();

  const handleUpdateCharacterPrompts = async ({
    id,
    characterPrompts,
  }: {
    id: Character["id"];
    characterPrompts?: Character["characterPrompts"];
  }) => {
    const response = await callActionWithIntercept(
      () => updateCharacterAction(id, {
        characterPrompts,
      }),
      { toast: toaster }
    );

    if (!response) return;

    if (response.success) {
      toaster.success("触发器列表更新成功");
    } else {
      toaster.error(response.message || "触发器列表更新失败");
    }
  };

  const handleUpdate = handleSubmit(async (data) => {
    // 先更新本地表格数据
    if (table && row) {
      // 更新 characterPrompts
      table.options.meta?.updateData(row.index, "characterPrompts", data);
    }

    // 然后调用 API 更新远程数据
    await handleUpdateCharacterPrompts({
      id,
      characterPrompts: data,
    });
  });
  // 每次编辑时重置表单并刷新key
  const handleEdit = () => {
    reset();
    setFormKey((k) => k + 1);
  };
  return (
    <EditableCellCustomForm
      onEdit={handleEdit}
      table={table}
      onSubmit={async () => {
        await handleUpdate();
        return formState.isValid;
      }}
      classNames={{
        viewContent: "min-w-[460px]! max-w-[460]! min-h-[240]! w-auto! overflow-visible",
        editContent: "min-w-[460px]! max-w-[460]! min-h-[240]! w-auto!",
      }}
      renderEdit={() => (
        <div className="flex flex-col gap-6 p-5">
           <Form {...form}>
            <FormTextarea
              className={cn(
                  "focus:outline-0! ring-0! w-full border p-2 h-[90]",
              )}
              key={`${formKey}-hello`} // 强制重置
              label="欢迎语提示词"
              name="hello"
              control={form.control}
              placeholder="请输入"
            />
             <FormTextarea
               className={cn(
                 "focus:outline-0! ring-0! w-full border p-2 h-[90]",
               )}
               key={`${formKey}-redeem`} // 强制重置
               label="F卡兑换成功提示词"
               name="redeem"
               control={form.control}
               placeholder="请输入"
             />
             <FormTextarea
               className={cn(
                 "focus:outline-0! ring-0! w-full border p-2 h-[90]",
               )}
               key={`${formKey}-wakeUp`} // 强制重置
               label="摇一摇唤醒提示词"
               name="wakeUp"
               control={form.control}
               placeholder="请输入"
             />
             <FormTextarea
               className={cn(
                 "focus:outline-0! ring-0! w-full border p-2 h-[90]",
               )}
               key={`${formKey}-lowBattery`} // 强制重置
               label="电量低提示词"
               name="lowBattery"
               control={form.control}
               placeholder="请输入"
             />
          </Form>
        </div>
      )}
      renderView={() => (
        <CharacterPromptsView characterPrompts={characterPrompts} />
      )}
      title={title}
    />
  );
}
