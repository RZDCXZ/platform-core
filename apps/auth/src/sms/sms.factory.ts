import { SmsTransporter } from "src/namespace/entities/sms.entity";

import { SendCaptchaSmsDto } from "./dto/sms.dto";

export abstract class SmsFactory {
  protected transporter: SmsTransporter;

  constructor() {
    // do nothing
  }

  abstract sendCaptchaSMS({
    phoneNumbers,
    code,
    dialingPrefix,
  }: SendCaptchaSmsDto): Promise<void>;
}
