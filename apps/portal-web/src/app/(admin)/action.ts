"use server";

import { lodash } from "@repo/ts-utils/lodash";

import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import type { ListResourceQuery, UpdateResourceDto } from "@/features/resource";
import {
  createResource,
  listResource,
  updateResource,
} from "@/features/resource";
import {
  createResourceLabel,
  listResourceLabel,
  type ListResourceLabelQuery,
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
        limit: 1000,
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
    // 对 labels 进行重拍, 和 presetLabelKeys 相匹配的 label 排前面, 方便展示
    const keyPriority = new Map(
      presetLabelKeys.map((key, index) => [key, index]),
    );
    const orderedLabels = [...existingLabels].sort((a, b) => {
      const aIdx =
        a.key == null
          ? Infinity
          : keyPriority.has(a.key)
            ? keyPriority.get(a.key)!
            : Infinity;
      const bIdx =
        b.key == null
          ? Infinity
          : keyPriority.has(b.key)
            ? keyPriority.get(b.key)!
            : Infinity;
      return aIdx - bIdx;
    });
    return orderedLabels;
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

export const upsertResouce = makeAction(
  async (key: string, dto: UpdateResourceDto) => {
    const partnerResp = await getPartnerByCurrentUser();
    if (partnerResp.data) {
      const existResource = (
        await listResource({
          key: [key],
          partnerId: partnerResp.data.id,
          limit: 1,
        })
      ).result;
      if (existResource.length) {
        const id = existResource[0].id;
        await updateResource(id, dto);
      } else {
        const { name = "", url = "", ...rest } = dto;
        await createResource({
          partnerId: partnerResp.data.id,
          key,
          name,
          url,
          ...rest,
        });
      }
    }
  },
);

export const listResourceLabelsByPartner = makeAction(
  async (query: Omit<ListResourceLabelQuery, "partnerId">) => {
    const partnerResp = await getPartnerByCurrentUser();
    if (partnerResp.data) {
      const res = await listResourceLabel({
        ...query,
        partnerId: partnerResp.data.id,
        limit: 1000,
      });
      return res.result;
    }
    return [];
  },
);
