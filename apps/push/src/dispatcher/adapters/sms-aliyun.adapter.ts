import { Injectable } from "@nestjs/common";

import { MessageChannel } from "src/message/entities/message.entity";
import { ProviderType } from "src/provider/entities/provider.entity";

import {
  MessageAdapter,
  MessagePayload,
} from "../interfaces/message-adapter.interface";

@Injectable()
export class SmsAliyunAdapter implements MessageAdapter {
  readonly channel = MessageChannel.SMS;
  readonly provider = ProviderType.ALI_YUN;

  async send(payload: MessagePayload): Promise<void> {
    // eslint-disable-next-line no-console -- debug
    console.log(
      `[SmsAliyunAdapter] sending to ${payload.deliveryRecord.userId}: ${payload.deliveryRecord.id}`,
    );
    // 实际集成阿里云 SDK
  }
}
