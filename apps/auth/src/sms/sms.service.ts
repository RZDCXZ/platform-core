import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { Namespace } from "src/namespace";
import {
  Sms,
  SmsAliyun,
  SmsStatus,
  SmsTransporter,
  SmsVolc,
} from "src/namespace/entities/sms.entity";

import { SendCaptchaSmsDto } from "./dto/sms.dto";
import { AliyunSmsClient } from "./sms.aliyun";
import { SmsFactory } from "./sms.factory";
import { VolcSmsClient } from "./sms.volc";

@Injectable()
export class SmsService {
  private buildSmsConfig(scope: Namespace): Sms {
    const isSmsOpen = scope.sms && scope.sms.status === SmsStatus.OPEN;

    // fallback 为false，且 sms 配置不存在或不可用时，抛出异常
    if (!settings.sms.fallback && !isSmsOpen) {
      throw new BadRequestException({
        code: errCodes.SMS_UNAVAILABLE,
        message: "SMS unavailable",
        details: [],
      });
    }

    const sms: Sms = isSmsOpen
      ? scope.sms
      : {
          transporter: settings.sms.transporter as SmsTransporter,
          aliyun: settings.sms.aliyun as SmsAliyun,
          volc: settings.sms.volc as SmsVolc,
        };

    return sms;
  }

  async sendCaptchaSMS(
    sendSMSDto: SendCaptchaSmsDto,
    scope: Namespace,
  ): Promise<void> {
    const sms = this.buildSmsConfig(scope);

    let client: SmsFactory;
    switch (sms.transporter) {
      case SmsTransporter.ALIYUN:
        client = new AliyunSmsClient(sms.aliyun);
        break;

      case SmsTransporter.VOLC:
        client = new VolcSmsClient(sms.volc);
        break;

      default:
        throw new InternalServerErrorException(
          `Unsupported sms transporter: ${sms.transporter}`,
        );
    }

    if (client) {
      client.sendCaptchaSMS(sendSMSDto);
    }
  }
}
