import { EmailAttachment } from "src/message/entities/message.entity";

export interface EmailSendResult {
  success: boolean;
  code?: string;
  message?: string;
  providerMsgId?: string;
}
/**
 * Email sender abstract class
 */
export abstract class EmailSender {
  protected configs: Record<string, any>;

  constructor(configs: Record<string, any>) {
    this.configs = configs;
  }

  /**
   * @description: 发送邮件
   * @param {string} from 发件人邮箱
   * @param {string} to 收件人邮箱
   * @param {string} subject 主题
   * @param {string} content 邮件内容
   * @return {EmailSendResult}
   */
  abstract send(
    from: string,
    to: string,
    subject: string,
    content: string,
    attachments?: EmailAttachment[],
    fromName?: string,
    replyTo?: string,
  ): Promise<EmailSendResult>;
}
