import type { Membership as BaseMembership } from "@haivivi/pal-sdk-ts-fetch";

import type { Membership } from "./type";

export function toMembership(membership: BaseMembership): Membership {
  return {
    active: membership.active,
    expireAt: membership.expireAt,
    uid: membership.uid,
    userScope: membership.userScope,
    gtmLabels: membership.gtmLabels,
    id: membership.id,
    createAt: membership.createAt,
    updateAt: membership.updateAt,
    createBy: membership.createBy,
    updateBy: membership.updateBy,
  };
}
