import { BadRequestException } from "@nestjs/common";

import { errCodes } from "src/common";
import { postMarkEmailConfigKeys } from "src/provider/constants";

import { EmailSender } from "./email-sender";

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
  ): Promise<boolean> {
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

      if (!response.ok) {
        throw new BadRequestException({
          code: errCodes.EMAIL_SEND_FAILED,
          message: `Postmark API error: ${result.Message || response.statusText}`,
          details: [
            {
              message: JSON.stringify(result),
              field: "email",
            },
          ],
        });
      }

      return true;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException({
        code: errCodes.EMAIL_SEND_FAILED,
        message: `Postmark send email failed: ${(error as any).message}`,
        details: [
          {
            message: (error as any).message,
            field: "email",
          },
        ],
      });
    }
  }
}
