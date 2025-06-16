import { BadRequestException } from "@nestjs/common";
import { SmsService } from "@volcengine/openapi/lib/services/sms";
import {
  SendSmsParams,
  SendSmsResponse,
} from "@volcengine/openapi/lib/services/sms/types";
import CryptoJS from "crypto-js";

import { errCodes } from "src/common";
import { hsyunSmsConfigKeys } from "src/provider/constants";

import { SmsSender } from "./sms-sender";

interface SendSmsParamsWithEncryptPhone
  extends Omit<SendSmsParams, "UserExtCode"> {
  encryptName: string;
}

class SmsServiceWithEncryptPhone extends SmsService {
  sendWithEncryptPhone = this.createAPI<
    SendSmsParamsWithEncryptPhone,
    SendSmsResponse
  >("SendSms", {
    method: "POST",
    contentType: "json",
    Version: "2020-01-01",
  });
}
/**
 * @description: 火山云短信发送服务
 */
export class HuoshanyunSmsSender extends SmsSender {
  private smsservice: SmsServiceWithEncryptPhone =
    new SmsServiceWithEncryptPhone();
  constructor(configs: Record<string, any>) {
    super(configs);
    this.smsservice.setAccessKeyId(configs[hsyunSmsConfigKeys.ACCESS_KEY_ID]);
    this.smsservice.setSecretKey(configs[hsyunSmsConfigKeys.SECRET_KEY]);
  }
  async send(
    phone: string,
    tempalteId: string,
    signature: string,
    templateParams: string,
  ): Promise<boolean> {
    const ret = await this.smsservice.sendWithEncryptPhone({
      SmsAccount: this.configs[hsyunSmsConfigKeys.SMS_ACCOUNT],
      Sign: signature,
      TemplateID: tempalteId,
      PhoneNumbers: this.encryptPhoneNumber(phone),
      TemplateParam: templateParams,
      Tag: "push-sms",
      encryptName: this.configs[hsyunSmsConfigKeys.ENCRYPTION_CONFIG_NAME],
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
    return true;
  }

  encryptPhoneNumber(phoneNumber: string) {
    const encryptIv = CryptoJS.enc.Utf8.parse(
      this.configs[hsyunSmsConfigKeys.ENCRYPTION_KEY].substring(0, 16),
    );
    const encryptSecret = CryptoJS.enc.Utf8.parse(
      this.configs[hsyunSmsConfigKeys.ENCRYPTION_KEY],
    );

    // 对手机号码进行填充并加盐
    const paddedPhoneNumber =
      phoneNumber + this.configs[hsyunSmsConfigKeys.ENCRYPTION_SALT];

    // 使用AES加密
    const ciphertext = CryptoJS.AES.encrypt(paddedPhoneNumber, encryptSecret, {
      iv: encryptIv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    // 返回加密后的Base64字符串
    return ciphertext.toString();
  }
}
