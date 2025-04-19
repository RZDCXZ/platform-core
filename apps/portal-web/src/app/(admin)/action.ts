'use server';

import { settings } from '@/config';
import { getMyInfo } from '@/features/auth';
import { getPartner } from '@/features/partner';
import type { ListResourceQuery } from '@/features/resource';
import { listResource } from '@/features/resource';
import { listResourceLabel } from '@/features/resource-label';
import { makeAction } from '@/lib/action';

export const getLoginUserInfo = makeAction(async () => {
  return getMyInfo();
});

export const getPartnerByCurrentUser = makeAction(async () => {
  const currentUser = await getMyInfo();
  const partner = await getPartner(`loginNsKey:${currentUser.scope}`);
  return partner;
});

export const listResourceByPartner = makeAction(
  async (query: Omit<ListResourceQuery, 'partnerId'>) => {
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

export const listPresetResourceLabelByPartner = makeAction(async () => {
  const partnerResp = await getPartnerByCurrentUser();
  if (partnerResp.data) {
    const res = await listResourceLabel({
      partnerId: partnerResp.data.id,
      limit: 1000,
      key: settings.resource.presetLabels.split(','),
    });
    return res.result;
  }
  return [];
});
