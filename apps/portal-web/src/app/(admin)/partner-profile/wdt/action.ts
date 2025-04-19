'use server';

import { listReseller } from '@/features/reseller';
import { makeAction } from '@/lib/action';
import { permissions } from '@/lib/routes';

export const listAllResellers = makeAction(
  async () => {
    const res = await listReseller({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredRoles: permissions.partnerProfile.view,
    },
  },
);
