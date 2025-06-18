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
  ): Promise<EmailSendResult> {
    try {
      const response = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Postmark-Server-Token": this.serverToken,
        },
        body: JSON.stringify({
          From: from,
          To: to,
          Subject: subject,
          HtmlBody: content,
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
}
