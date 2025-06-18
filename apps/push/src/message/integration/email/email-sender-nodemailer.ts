import { BadRequestException } from "@nestjs/common";
import { createTransport, Transporter } from "nodemailer";

import { errCodes } from "src/common";
import { nodeMailerEmailConfigKeys } from "src/provider/constants";

import { EmailSender } from "./email-sender";

/**
 * NodeMailer email sender service
 */
export class NodeMailerEmailSender extends EmailSender {
  private transporter: Transporter;

  constructor(configs: Record<string, any>) {
    super(configs);

    const host = configs[nodeMailerEmailConfigKeys.SERVER_HOST];
    const port = Number(configs[nodeMailerEmailConfigKeys.SERVER_PORT]);
    const enableEncryption =
      configs[nodeMailerEmailConfigKeys.ENABLE_ENCRYPTION] === "true";
    const authorize = configs[nodeMailerEmailConfigKeys.ENABLE_AUTH] === "true";
    const username = configs[nodeMailerEmailConfigKeys.USERNAME];
    const password = configs[nodeMailerEmailConfigKeys.PASSWORD];

    // Fix the secure logic based on port
    // ** Gmail: port 587 = secure: false (STARTTLS), port 465 = secure: true (SSL) **
    let secure = false;
    if (enableEncryption) {
      secure = port === 465; // Only use secure: true for port 465
    }

    // Use the same logic as the working version but with corrected secure logic
    const transportConfig = {
      host,
      port,
      secure, // Corrected based on port
      tls: {
        rejectUnauthorized: authorize,
      },
      auth: {
        user: username,
        pass: password,
      },
    };

    this.transporter = createTransport(transportConfig);
  }

  async send(
    from: string,
    to: string,
    subject: string,
    content: string,
  ): Promise<boolean> {
    try {
      await this.transporter.sendMail({
        from,
        to,
        subject,
        html: content,
      });
      return true;
    } catch (error: any) {
      if (error?.message) {
        console.error("Error message:", error.message);
      }
      if (error?.code) {
        console.error("Error code:", error.code);
      }

      throw new BadRequestException({
        code: errCodes.EMAIL_SEND_FAILED,
        message: JSON.stringify(error),
        details: [
          {
            message: JSON.stringify(error),
            field: "email",
          },
        ],
      });
    }
  }
}
