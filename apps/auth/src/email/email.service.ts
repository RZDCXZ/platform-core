import fs from "fs";

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import dayjs from "@repo/ts-utils/dayjs";
import nodemailer from "nodemailer";
import { ServerClient } from "postmark";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { Namespace } from "src/namespace";
import {
  Email,
  EmailNodemailer,
  EmailPostmark,
  EmailStatus,
  EmailTransporter,
} from "src/namespace/entities/email.entity";

import { SendCaptchaEmailDto, SendEmailDto } from "./dto/send-email.dto";

@Injectable()
export class EmailService {
  private getTemplateContent(templatePath: string) {
    return fs.readFileSync(templatePath, "utf-8");
  }

  private buildEmailConfig(scope: Namespace): Email {
    const isEmailOpen = scope.email && scope.email.status === EmailStatus.OPEN;
    if (!settings.email.fallback && !isEmailOpen) {
      throw new BadRequestException({
        code: errCodes.EMAIL_UNAVAILABLE,
        message: "Email unavailable",
        details: [],
      });
    }

    if (isEmailOpen) {
      return scope.email;
    }

    const { templatePath } = settings.captcha.email;
    const commonHtmlContent = this.getTemplateContent(templatePath);

    return {
      transporter: settings.email.transporter as EmailTransporter,
      postmark: {
        ...settings.email.postmark,
        htmlContent: commonHtmlContent,
      } as EmailPostmark,
      nodemailer: {
        ...settings.email.nodemailer,
        port: String(settings.email.nodemailer.port),
        htmlContent: commonHtmlContent,
      } as EmailNodemailer,
    };
  }

  private async sendEmailByNodemailer(
    { from, to, subject, htmlContent }: SendEmailDto,
    options: EmailNodemailer,
  ) {
    const { host, port, secure, authorize, username, password } = options;
    const nodemailerTransporter = nodemailer.createTransport({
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

    await nodemailerTransporter.sendMail({
      from,
      to,
      subject,
      html: htmlContent,
    });
  }

  private async sendEmailByPostmark(
    { from, to, subject, htmlContent }: SendEmailDto,
    options: EmailPostmark,
  ) {
    const postmarkClient = new ServerClient(options.token);

    await postmarkClient.sendEmail({
      From: from,
      To: to,
      Subject: subject,
      HtmlBody: htmlContent,
    });
  }

  private buildHtmlBody(htmlContent: string, to: string, code: string) {
    let htmlBody = htmlContent.replace(
      /\{{email}}/gi,
      to.split("").join("&#8203;"),
    );
    htmlBody = htmlBody.replace(/\{{code}}/gi, code);
    htmlBody = htmlBody.replace(
      /\{{time}}/gi,
      dayjs().format("YYYY-MM-DD HH:mm:ss"),
    );

    return htmlBody;
  }

  async sendCaptchaEmail({ to, code }: SendCaptchaEmailDto, scope: Namespace) {
    const emailConfig = this.buildEmailConfig(scope);
    const { subject } = settings.captcha.email;

    if (emailConfig.transporter === EmailTransporter.NODEMAILER) {
      const htmlContent = this.buildHtmlBody(
        emailConfig.nodemailer.htmlContent,
        to,
        code,
      );
      await this.sendEmailByNodemailer(
        {
          from: emailConfig.nodemailer.from,
          to,
          subject,
          htmlContent,
        },
        emailConfig.nodemailer,
      );
    } else if (emailConfig.transporter === EmailTransporter.POSTMARK) {
      const htmlContent = this.buildHtmlBody(
        emailConfig.postmark.htmlContent,
        to,
        code,
      );
      await this.sendEmailByPostmark(
        {
          from: emailConfig.postmark.from,
          to,
          subject,
          htmlContent,
        },
        emailConfig.postmark,
      );
    } else {
      throw new InternalServerErrorException(
        `Unsupported email transporter: ${emailConfig.transporter}`,
      );
    }
  }
}
