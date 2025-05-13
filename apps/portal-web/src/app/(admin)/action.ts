"use server";

import { lodash } from "@repo/ts-utils/lodash";

import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import type { ListResourceQuery } from "@/features/resource";
import { listResource } from "@/features/resource";
import {
  createResourceLabel,
  listResourceLabel,
  toPresetLabels,
} from "@/features/resource-label";
import { makeAction } from "@/lib/action";

export const getLoginUserInfo = makeAction(async () => getMyInfo());

export const getPartnerByCurrentUser = makeAction(async () => {
  const currentUser = await getMyInfo();
  const partner = await getPartner(`loginNsKey:${currentUser.scope}`);
  return partner;
});

export const listResourceByPartner = makeAction(
  async (query: Omit<ListResourceQuery, "partnerId">) => {
    const partnerResp = await getPartnerByCurrentUser();
    if (partnerResp.data) {
      const res = await listResource({
        ...query,
        partnerId: partnerResp.data.id,
      });
      return res.result;
    }
    return [];
  },
);

export const listPresetResourceLabelByPartner = makeAction(
  async (presetLabelKeys: string[]) => {
    const partnerResp = await getPartnerByCurrentUser();
    if (!partnerResp.data) return [];
    const partnerId = partnerResp.data.id;

    const { result: existingLabels } = await listResourceLabel({
      partnerId,
      limit: 1000,
      key: presetLabelKeys,
    });

    const existingKeys = lodash.uniq(existingLabels.map((label) => label.key));
    const missingKeys = presetLabelKeys.filter(
      (key) => !existingKeys.includes(key),
    );

    if (missingKeys.length) {
      const newLabelsData = toPresetLabels(missingKeys);

      const newLabels = await Promise.all(
        newLabelsData.map((label) =>
          createResourceLabel({ ...label, partnerId }),
        ),
      );

      existingLabels.push(...newLabels);
    }
    return existingLabels;
  },
);

export const getResourceByKey = makeAction(async (key: string) => {
  const partnerResp = await getPartnerByCurrentUser();
  if (partnerResp.data) {
    const res = await listResource({
      key: [key],
      partnerId: partnerResp.data.id,
      limit: 1,
    });
    if (res.result.length) {
      return res.result[0];
    }
  }
});
