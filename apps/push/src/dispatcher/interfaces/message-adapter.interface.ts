import { DeliveryRecord } from "src/delivery-record/entities/delivery-record.entity";
import { ChannelType } from "src/message/entities/message.entity";
import { ProviderType } from "src/provider/entities/provider.entity";

export interface MessagePayload {
  deliveryRecord: DeliveryRecord;
}

export interface MessageAdapter {
  readonly channel: ChannelType;
  readonly provider: ProviderType;

  send(payload: MessagePayload): Promise<void>;
}
