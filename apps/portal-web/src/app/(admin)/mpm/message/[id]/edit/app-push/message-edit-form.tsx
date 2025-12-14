"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { updateMessageAction } from "@/app/(admin)/mpm/message/action";
import { AppPushMessageContentSection } from "@/app/(admin)/mpm/message/components/app-push/message-content-section";
import {
  createAppPushMessageSchema,
  CreateMessageSchemaType,
} from "@/app/(admin)/mpm/message/components/app-push/schema";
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

interface AppPushMessageEditFormProps {
  message: MessageWithExpandInfo;
  projectId?: string;
  projectKey?: string;
}

export function AppPushMessageEditForm({
  message,
  projectId,
  projectKey,
}: AppPushMessageEditFormProps) {
  const router = useRouter();
  const toaster = useToast();

  const form = useForm<CreateMessageSchemaType>({
    resolver: zodResolver(createAppPushMessageSchema),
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
        ?.filter((config) => config.channelType === "APPPUSH")
        .map((config) => ({
          ...config,
          channelType: "APPPUSH" as const,
          badge: "badge" in config ? config.badge || undefined : undefined,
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

  const onUpdate = async (data: CreateMessageSchemaType) => {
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
      toaster.success("推送通知更新成功");
      router.push(
        withKey(routes.apps.mpm.message.index.path, projectKey),
      );
    } else {
      if (result.errors && Object.keys(result.errors).length > 0) {
        Object.entries(result.errors).forEach(([key, message]) => {
          if (key === "channelConfig") {
            toaster.error(message);
          } else {
            form.setError(key as keyof CreateMessageSchemaType, {
              message,
            });
          }
        });
      } else {
        toaster.error(result.message || "推送通知更新失败");
      }
    }
  };

  const onCancel = () => {
    router.back();
  };

  return (
    <Form {...form}>
      <MessageFormLayout
        title="编辑推送通知"
        leftPanel={
          <MessageBasicSection
            control={form.control}
            initialScheduledAt={!!message.scheduledAt}
            projectId={projectId}
            initialDigitalContentInfos={message.digitalContentInfos}
          />
        }
        rightPanel={<AppPushMessageContentSection control={form.control} />}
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
