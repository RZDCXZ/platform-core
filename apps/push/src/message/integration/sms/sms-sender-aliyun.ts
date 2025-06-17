import SMSClient from "@alicloud/sms-sdk";
import { BadRequestException } from "@nestjs/common";

import { errCodes } from "src/common";
import { aliyunSmsConfigKeys } from "src/provider/constants";

import { SmsSender } from "./sms-sender";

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
  ): Promise<boolean> {
    const result = await this.smsClient.sendSMS({
      PhoneNumbers: phone,
      SignName: signature,
      TemplateCode: templateId,
      TemplateParam: templateParams || undefined,
    });

    if (result.Code !== "OK") {
      throw new BadRequestException({
        code: errCodes.SMS_SEND_FAILED,
        message: JSON.stringify(result),
        details: [
          {
            message: JSON.stringify(result),
            field: "sms",
          },
        ],
      });
    }

    return true;
  }
}
