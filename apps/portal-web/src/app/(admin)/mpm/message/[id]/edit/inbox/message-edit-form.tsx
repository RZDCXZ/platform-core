"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { updateMessageAction } from "@/app/(admin)/mpm/message/action";
import { InboxMessageContentSection } from "@/app/(admin)/mpm/message/components/inbox/message-content-section";
import {
  createInboxMessageSchema,
  CreateInboxMessageSchemaType,
} from "@/app/(admin)/mpm/message/components/inbox/schema";
import { MessageActions } from "@/app/(admin)/mpm/message/components/message-actions";
import { MessageBasicSection } from "@/app/(admin)/mpm/message/components/message-basic-section";
import { MessageFormLayout } from "@/app/(admin)/mpm/message/components/message-form-layout";
import { withKey } from "@/app/(admin)/mpm/utils";
import { Form } from "@/components/ui/form";
import {
  toRecipient,
  MessageWithExpandInfo,
  toRecipientValue,
} from "@/features/push/message";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface InboxMessageEditFormProps {
  message: MessageWithExpandInfo;
  projectId?: string;
  projectKey?: string;
}

export function InboxMessageEditForm({
  message,
  projectId,
  projectKey,
}: InboxMessageEditFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateInboxMessageSchemaType>({
    resolver: zodResolver(createInboxMessageSchema),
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
        ?.filter((config) => config.channelType === "INBOX")
        .map((config) => ({
          ...config,
          channelType: "INBOX" as const,
          action: "action" in config ? config.action || undefined : undefined,
        })),
      digitalContents: message.digitalContents || [],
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

  const onUpdate = async (data: CreateInboxMessageSchemaType) => {
    if (!projectId) {
      toaster.error("请先设置消息所属项目");
      return;
    }

    const { recipient, scheduledAt, expiresAt, digitalContents, ...rest } = data;
    const result = await updateMessageAction(message.id, {
      ...rest,
      scheduledAt: scheduledAt ?? null,
      expiresAt: expiresAt ?? null,
      recipient: toRecipient(recipient),
      projectId,
      ...(digitalContents && { digitalContents }),
    });

    if (result.success) {
      toaster.success("应用内消息更新成功");
      router.push(
        withKey(routes.apps.mpm.message.index.path, projectKey),
      );
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          if (key === "channelConfig") {
            toaster.error(message);
          } else {
            form.setError(key as keyof CreateInboxMessageSchemaType, {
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
            initialDigitalContentInfos={message.digitalContentInfos}
          />
        }
        rightPanel={<InboxMessageContentSection control={form.control} />}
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
