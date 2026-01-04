import {
  getDeliveryRecord,
  listDeliveryRecord,
  ListDeliveryRecordData,
  updateDeliveryRecord,
} from "@haivivi/push-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import {
  InboxMessageContentQuery,
  InboxMessageQuery,
} from "./dto/list-inbox-message.dto";
import { InboxMessageContent } from "./entities/inbox-message-content.entity";
import { InboxMessage, InboxStatus } from "./entities/inbox-message.entity";

export type ListInboxMessageResult = {
  list: InboxMessage[];
  count?: number;
};

@Injectable()
export class InboxMessageService {
  async list(
    uid: string,
    query: InboxMessageQuery,
  ): Promise<ListInboxMessageResult> {
    const { _sort, status, ...rest } = query;
    const res = await listDeliveryRecord({
      query: {
        userId: uid,
        channelType: ["INBOX"],
        ...(status !== undefined && {
          status:
            status === InboxStatus.READ
              ? ["READ"]
              : status === InboxStatus.UNREAD
                ? ["DELIVERED"]
                : undefined,
        }),
        ...(_sort && { _sort: _sort }),
        ...rest,
      },
    } as ListDeliveryRecordData);

    const list = res.data.map((item) =>
      InboxMessage.transToInstance(item, query.language),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async get(
    id: string,
    query: InboxMessageContentQuery,
  ): Promise<InboxMessageContent> {
    const res = await getDeliveryRecord({
      path: {
        deliveryRecordId: id,
      },
    });
    return InboxMessageContent.transToInstance(res.data, query.language);
  }

  async markAsRead(id: string): Promise<void> {
    await updateDeliveryRecord({
      path: {
        deliveryRecordId: id,
      },
      body: {
        status: "READ",
      },
    });
  }
}
