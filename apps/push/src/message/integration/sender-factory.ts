import { ProviderType } from "src/provider/entities/provider.entity";

import { AppSender } from "./app/app-sender";
import { JiguangAppSender } from "./app/app-sender-jiguang";
import { EmailSender } from "./email/email-sender";
import { NodeMailerEmailSender } from "./email/email-sender-nodemailer";
import { PostmarkEmailSender } from "./email/email-sender-postmark";
import { SmsSender } from "./sms/sms-sender";
import { AliyunSmsSender } from "./sms/sms-sender-aliyun";
import { HuoshanyunSmsSender } from "./sms/sms-sender-huoshanyun";

export const getSmsSender = (
  providerType: ProviderType,
  configs: Record<string, any>,
): SmsSender | null => {
  switch (providerType) {
    case ProviderType.HUOSHANYUN:
      return new HuoshanyunSmsSender(configs);
    case ProviderType.ALIYUN:
      return new AliyunSmsSender(configs);
    default:
      return null;
  }
};

export const getEmailSender = (
  providerType: ProviderType,
  configs: Record<string, any>,
): EmailSender | null => {
  switch (providerType) {
    case ProviderType.POSTMARK:
      return new PostmarkEmailSender(configs);
    case ProviderType.NODEMAILER:
      return new NodeMailerEmailSender(configs);
    default:
      return null;
  }
};

export const getAppSender = (
  providerType: ProviderType,
  configs: Record<string, any>,
): AppSender | null => {
  switch (providerType) {
    case ProviderType.JIGUANG:
      return new JiguangAppSender(configs);
    default:
      return null;
  }
};
