import { BadRequestException } from "@nestjs/common";
import { phoneIsCN } from "@repo/ts-utils/phone";
import { defaultService } from "@volcengine/openapi/lib/services/sms";
import CryptoJS from "crypto-js";

import { errCodes } from "src/common";
import { SmsVolc } from "src/namespace/entities/sms.entity";

import { SendCaptchaSmsDto } from "./dto/sms.dto";
import { SmsFactory } from "./sms.factory";

export class VolcSmsClient extends SmsFactory {
  private sms: SmsVolc;

  constructor(config: SmsVolc) {
    super();
    this.sms = config;
  }

  encryptPhoneNumber(phoneNumber: string) {
    const encryptIv = CryptoJS.enc.Utf8.parse(
      this.sms.encryptSecret.substring(0, 16),
    );
    const encryptSecret = CryptoJS.enc.Utf8.parse(this.sms.encryptSecret);

    // 对手机号码进行填充并加盐
    const paddedPhoneNumber = phoneNumber + this.sms.encryptSalt;

    // 使用AES加密
    const ciphertext = CryptoJS.AES.encrypt(paddedPhoneNumber, encryptSecret, {
      iv: encryptIv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    // 返回加密后的Base64字符串
    return ciphertext.toString();
  }

  async sendCaptchaSMS({
    phoneNumbers,
    code,
    dialingPrefix,
  }: SendCaptchaSmsDto): Promise<void> {
    const client: any = defaultService;
    client.setAccessKeyId(this.sms.accessKeyId);
    client.setSecretKey(this.sms.secretKey);

    const templateCode = phoneIsCN(dialingPrefix)
      ? this.sms.template
      : this.sms.intlTemplate;

    const sign = phoneIsCN(dialingPrefix) ? this.sms.sign : this.sms.intlSign;

    const ret = await client.Send({
      SmsAccount: this.sms.smsAccount,
      Sign: sign,
      TemplateID: templateCode,
      PhoneNumbers: this.encryptPhoneNumber(phoneNumbers),
      TemplateParam: code,
      Tag: "tag",
      encryptName: this.sms.encryptName,
    });

    if (ret.ResponseMetadata.Error) {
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
