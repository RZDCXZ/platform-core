import { getObject } from "src/lib/s3";
import { EmailAttachment } from "src/message/entities/message.entity";
import { postMarkEmailConfigKeys } from "src/provider/constants";

import { EmailSendResult, EmailSender } from "./email-sender";

/**
 * @description: Postmark邮件发送服务
 */
export class PostmarkEmailSender extends EmailSender {
  private serverToken: string;

  constructor(configs: Record<string, any>) {
    super(configs);
    this.serverToken = configs[postMarkEmailConfigKeys.API_TOKEN];
  }

  async send(
    from: string,
    to: string,
    subject: string,
    content: string,
    attachments?: EmailAttachment[],
    fromName?: string,
    replyTo?: string,
  ): Promise<EmailSendResult> {
    try {
      const response = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Postmark-Server-Token": this.serverToken,
        },
        body: JSON.stringify({
          From: fromName ? `"${fromName}" <${from}>` : from,
          To: to,
          Subject: subject,
          HtmlBody: content,
          Attachments: await this.resolveEmailAttachments(attachments),
          ReplyTo: replyTo,
        }),
      });
      const result = await response.json();
      return {
        success: result != undefined && result.ErrorCode == 0,
        providerMsgId: result.MessageID,
        message: result.Message,
        code: result.ErrorCode,
      };
    } catch (error) {
      return {
        success: false,
        code: "HTTP_ERROR",
        message: JSON.stringify(error),
      };
    }
  }

  async resolveEmailAttachments(
    attachments?: EmailAttachment[],
  ): Promise<any[] | undefined> {
    if (!attachments || attachments.length === 0) return;

    const resolved = await Promise.all(
      attachments.map(async (att) => {
        let buffer: Buffer | undefined;
        try {
          buffer = await getObject(att.href);
          if (!buffer) throw new Error(`无法获取附件内容: ${att.href}`);
        } catch (error) {
          try {
            const abortController = new AbortController();
            const timeoutId = setTimeout(() => abortController.abort(), 30000);

            const response = await fetch(att.href, {
              signal: abortController.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
              throw new Error(
                `HTTP请求失败: ${response.status} ${response.statusText}`,
              );
            }

            const arrayBuffer = await response.arrayBuffer();
            buffer = Buffer.from(arrayBuffer);
          } catch (httpError) {
            throw httpError;
          }
        }
        return {
          Name: att.filename,
          Content: buffer.toString("base64"),
          ContentType: att.contentType,
        };
      }),
    );
    return resolved;
  }
}
