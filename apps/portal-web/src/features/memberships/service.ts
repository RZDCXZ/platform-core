'use server';

import { pal } from '@/lib/sdk';

import { toMembership } from './dto';

export async function getMembershipByUser(uid: string) {
  const res = await pal.getMembershipByUser({
    body: {
      uid,
    },
  });
  return toMembership(res.data);
}
