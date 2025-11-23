"use client";

import { createTriggerAction } from "@/app/(admin)/dce/chat-topic/action";
import {
  editTriggerInfoSchema,
  type EditTriggerInfoSchemaType,
} from "@/app/(admin)/dce/chat-topic/schema";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { useTrigger } from "@/app/(admin)/dce/chat-topic/use-trigger";
import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormInput } from "@/components/forms/input";

interface CreateTriggerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTriggerModal({
  open,
  onOpenChange,
}: CreateTriggerModalProps) {
  const { chatTopic } = useChatTopic();
  const { setTriggers } = useTrigger();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: editTriggerInfoSchema,
    defaultValues: {
      description: "",
      key: "",
      name: "",
      type: "CHAT_TOPIC",
    },
    deps: [chatTopic?.id],
    async onSubmit(data, { toast, close, setError }) {
      if (!chatTopic) {
        toast.error("请先选择聊天主题");
        return;
      }

      const response = await createTriggerAction({
        ...data,
        target: chatTopic.id,
      });

      if (response.success) {
        toast.success("触发器创建成功");
        setTriggers((pre) => [...pre, response.data!]);
        close();
        onOpenChange(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof EditTriggerInfoSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "触发器创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="创建触发器"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="唯一 KEY"
        name="key"
        control={form.control}
        placeholder="请输入"
      />
      <FormInput
        label="触发器名称"
        name="name"
        control={form.control}
        placeholder="请输入"
      />
      <FormInput
        label="触发器描述"
        name="description"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}
