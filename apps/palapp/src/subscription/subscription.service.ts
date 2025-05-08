import {
  getSubscription,
  listSubscriptions,
  ListSubscriptionsData,
} from "@haivivi/pal-sdk-ts-fetch";
import { ForbiddenException, Injectable } from "@nestjs/common";

import { errCodes } from "src/common";
import { ResourceRole } from "src/common/resource-role";

import { PalAppListSubscriptionQuery } from "./dto/list-subscription.dto";
import { PalAppSubscription } from "./entities/subscription.entity";

export type ListSubscriptionResult = {
  list: PalAppSubscription[];
  count?: number;
};

@Injectable()
export class SubscriptionService {
  async list(
    uid: string,
    query: PalAppListSubscriptionQuery,
  ): Promise<ListSubscriptionResult> {
    const res = await listSubscriptions({
      query: {
        ...query,
        uid,
      },
    } as ListSubscriptionsData);
    const list = res.data.map((subscription) =>
      PalAppSubscription.transToInstance(subscription),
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

  async get(id: string): Promise<PalAppSubscription> {
    const res = await getSubscription({
      path: {
        subscriptionId: id,
      },
    });
    return PalAppSubscription.transToInstance(res.data);
  }

  /**
   * 获取用户在该资源中的角色列表
   * @param userId
   * @param subscription
   * @returns
   */
  getRoles(userId: string, subscription: PalAppSubscription): ResourceRole[] {
    const roles = [];
    if (subscription.uid === userId) {
      roles.push(ResourceRole.OWNER);
    }
    return roles;
  }

  /**
   * 判断是否可以查看该资源
   * @param userId
   * @param subscription
   * @returns
   */
  canView(
    userId: string,
    subscription: PalAppSubscription,
  ): PalAppSubscription {
    const roles = this.getRoles(userId, subscription);
    if (!roles.includes(ResourceRole.OWNER)) {
      throw new ForbiddenException({
        code: errCodes.SUBSCRIPTION_VIEW_FORBIDDEN,
        message: `The user ${userId} has no permission to view the subscription ${subscription.id}.`,
        details: [
          {
            message: `The user ${userId} has no permission to view the subscription ${subscription.id}.`,
            field: "userId",
          },
          {
            message: `The user ${userId} has no permission to view the subscription ${subscription.id}.`,
            field: "subscriptionId",
          },
        ],
      });
    }
    return subscription;
  }
}
