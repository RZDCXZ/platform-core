import { BadRequestException } from "@nestjs/common";
import { createTransport, Transporter } from "nodemailer";

import { errCodes } from "src/common";
import { settings } from "src/config";

import { EmailSender } from "./email-sender";

/**
 * NodeMailer email sender service
 */
export class NodeMailerEmailSender extends EmailSender {
  private transporter: Transporter;

  constructor() {
    super({});
    const { host, port, secure, authorize, username, password } =
      settings.email.nodemailer;
    this.transporter = createTransport({
      host,
      port: Number(port),
      secure,
      tls: {
        rejectUnauthorized: authorize,
      },
      auth: {
        user: username,
        pass: password,
      },
    });
  }

  async send(
    to: string,
    subject: string,
    htmlContent: string,
  ): Promise<boolean> {
    const { from } = settings.email.nodemailer;

    try {
      await this.transporter.sendMail({
        from,
        to,
        subject,
        html: htmlContent,
      });
      return true;
    } catch (error) {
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
