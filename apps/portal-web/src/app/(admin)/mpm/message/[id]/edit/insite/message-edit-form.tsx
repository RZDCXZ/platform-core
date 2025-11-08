"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { updateMessageAction } from "@/app/(admin)/mpm/message/action";
import { InsiteMessageContentSection } from "@/app/(admin)/mpm/message/components/insite/message-content-section";
import {
  createInsiteMessageSchema,
  CreateInsiteMessageSchemaType,
} from "@/app/(admin)/mpm/message/components/insite/schema";
import { MessageActions } from "@/app/(admin)/mpm/message/components/message-actions";
import { MessageBasicSection } from "@/app/(admin)/mpm/message/components/message-basic-section";
import { MessageFormLayout } from "@/app/(admin)/mpm/message/components/message-form-layout";
import { Form } from "@/components/ui/form";
import { toRecipient, Message, toRecipientValue } from "@/features/push/message";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface InsiteMessageEditFormProps {
  message: Message;
  projectId?: string;
}

export function InsiteMessageEditForm({
  message,
  projectId,
}: InsiteMessageEditFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateInsiteMessageSchemaType>({
    resolver: zodResolver(createInsiteMessageSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      publish: message.messageStatus !== "DRAFT",
      title: message.title || "",
      tags: message.tags || [],
      recipient: toRecipientValue(message.recipient),
      expiresAt: message.expiresAt ? new Date(message.expiresAt) : undefined,
      scheduledAt: message.scheduledAt
        ? new Date(message.scheduledAt)
        : undefined,
      channelConfig: message.channelConfig
        ?.filter((config) => config.channelType === "INSITE")
        .map((config) => ({
          ...config,
          channelType: "INSITE" as const,
          action: "action" in config ? config.action || undefined : undefined,
        })),
    },
  });

  const handlePublish = () => {
    form.setValue("publish", true);
    form.handleSubmit((data) => onUpdate(data))();
  };

  const handleSaveDraft = () => {
    form.setValue("publish", false);
    form.handleSubmit((data) => onUpdate(data))();
  };

  const onUpdate = async (data: CreateInsiteMessageSchemaType) => {
    if (!projectId) {
      toaster.error("请先设置消息所属项目");
      return;
    }

    const { recipient, scheduledAt, expiresAt, ...rest } = data;
    const result = await updateMessageAction(message.id, {
      ...rest,
      scheduledAt: scheduledAt ?? null,
      expiresAt: expiresAt ?? null,
      recipient: toRecipient(recipient),
      projectId,
    });

    if (result.success) {
      toaster.success("应用内消息更新成功");
      router.push(routes.apps.mpm.message.index.path);
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          if (key === "channelConfig") {
            toaster.error(message);
          } else {
            form.setError(key as keyof CreateInsiteMessageSchemaType, {
              message,
            });
          }
        });
      } else {
        toaster.error(result.message || "应用内消息更新失败");
      }
    }
  };

  const onCancel = () => {
    router.back();
  };

  return (
    <Form {...form}>
      <MessageFormLayout
        title="编辑应用内消息"
        leftPanel={
          <MessageBasicSection
            control={form.control}
            initialScheduledAt={!!message.scheduledAt}
            projectId={projectId}
          />
        }
        rightPanel={<InsiteMessageContentSection control={form.control} />}
        actions={
          <MessageActions
            onPublish={handlePublish}
            onSaveDraft={handleSaveDraft}
            onCancel={onCancel}
            isSubmitting={form.formState.isSubmitting}
          />
        }
      />
    </Form>
  );
}
