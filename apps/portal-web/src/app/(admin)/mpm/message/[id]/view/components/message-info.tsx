import { format } from "date-fns";

import { Description, DescriptionItem } from "@/components/description";
import { Badge } from "@/components/ui/badge";
import {
  getRecipientText,
  toMessageStatusText,
  type Message,
} from "@/features/message";

interface MessageInfoProps {
  message: Message;
  title: string;
}

export function MessageInfo({ message, title }: MessageInfoProps) {
  return (
    <div className="border-border-table w-1/3 min-w-[400px] overflow-y-auto border-r-[0.5px]">
      <div className="h-[618px]">
        <h2 className="border-border-table text-foreground/80 border-b-[0.5px] px-5 py-3 text-sm font-medium">
          {title}
        </h2>

        <Description className="space-y-6 p-5">
          <DescriptionItem label="消息标题">
            {message.title || "-"}
          </DescriptionItem>

          {message.tags && message.tags.length > 0 && (
            <DescriptionItem label="消息标签">
              <div className="flex flex-wrap gap-2">
                {message.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    className="bg-primary/10 text-primary font-normal"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </DescriptionItem>
          )}

          <DescriptionItem label="状态">
            {toMessageStatusText(message.messageStatus)}
          </DescriptionItem>

          <DescriptionItem label="过期时间">
            {message.expiresAt
              ? format(new Date(message.expiresAt), "yyyy-MM-dd HH:mm:ss")
              : "-"}
          </DescriptionItem>

          <DescriptionItem label="收件人">
            {getRecipientText(message.recipient)}
          </DescriptionItem>

          {message.messageStatus !== "DRAFT" && (
            <DescriptionItem label="发送状态统计">
              {message.statusSummary ? (
                <div className="text-sm">
                  <div>总接收者: {message.statusSummary.recipientCount}</div>
                  <div>发送成功: {message.statusSummary.sentCount}</div>
                  <div>送达: {message.statusSummary.deliveredCount}</div>
                  <div>已读: {message.statusSummary.readCount}</div>
                  <div>发送失败: {message.statusSummary.failedCount}</div>
                </div>
              ) : (
                "-"
              )}
            </DescriptionItem>
          )}
        </Description>
      </div>
    </div>
  );
}
