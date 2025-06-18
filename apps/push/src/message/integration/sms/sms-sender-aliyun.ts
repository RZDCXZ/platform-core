import SMSClient from "@alicloud/sms-sdk";

import { aliyunSmsConfigKeys } from "src/provider/constants";

import { SmsSendResult, SmsSender } from "./sms-sender";

/**
 * @description: 阿里云短信发送服务
 */
export class AliyunSmsSender extends SmsSender {
  private smsClient: SMSClient;

  constructor(configs: Record<string, any>) {
    super(configs);
    this.smsClient = new SMSClient({
      accessKeyId: configs[aliyunSmsConfigKeys.ACCESS_KEY_ID],
      secretAccessKey: configs[aliyunSmsConfigKeys.SECRET_KEY],
    });
  }

  async send(
    phone: string,
    templateId: string,
    signature: string,
    templateParams: string,
  ): Promise<SmsSendResult> {
    const result = await this.smsClient.sendSMS({
      PhoneNumbers: phone,
      SignName: signature,
      TemplateCode: templateId,
      TemplateParam: templateParams || undefined,
    });
    return {
      success: result !== undefined && result.Code === "OK",
      code: result?.Code,
      message: result?.Message,
      providerMsgId: result?.BizId,
    };
  }
}
