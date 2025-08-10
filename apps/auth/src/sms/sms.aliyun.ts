import SMSClient from "@alicloud/sms-sdk";
import { BadRequestException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { phoneIsCN } from "@repo/ts-utils/phone";

import { errCodes } from "src/common";
import { SmsAliyun } from "src/namespace/entities/sms.entity";

import { SendCaptchaSmsDto } from "./dto/sms.dto";
import { SmsFactory } from "./sms.factory";

export class AliyunSmsClient extends SmsFactory {
  private sms: SmsAliyun;

  constructor(config: SmsAliyun) {
    super();
    this.sms = config;
  }

  async sendCaptchaSMS({
    phoneNumbers,
    code,
    dialingPrefix,
  }: SendCaptchaSmsDto): Promise<void> {
    const client = new SMSClient({
      accessKeyId: this.sms.accessKeyId,
      secretAccessKey: this.sms.secretAccessKey,
    });

    const templateCode = phoneIsCN(dialingPrefix)
      ? this.sms.template
      : this.sms.intlTemplate;

    const sign = phoneIsCN(dialingPrefix) ? this.sms.sign : this.sms.intlSign;

    const ret = await client.sendSMS({
      PhoneNumbers: lodash.trimStart(phoneNumbers, "+"),
      SignName: sign,
      TemplateCode: templateCode,
      TemplateParam: code,
    });

    if (ret.Code !== "OK") {
      throw new BadRequestException({
        code: errCodes.SMS_SEND_FAILED,
        message: JSON.stringify(ret),
        details: [
          {
            message: JSON.stringify(ret),
            field: "sms",
          },
        ],
      });
    }
  }
}
