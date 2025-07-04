import { User } from '@haivivi/auth-sdk-ts';
import { PalUser } from '@haivivi/pal-sdk-ts';

import { BUBBLEPAL_NS, CORP_NS, PAL_USER_SCOPES, ROOT_NS } from 'src/config';
import { auth } from 'src/services';

export * from './clear';
export * from './mock/achievement';
export * from './mock/achievement-progress';
export * from './mock/achievement-type';
export * from './mock/character/dingguagua';
export * from './mock/character/einstein';
export * from './mock/character/elsa';
export * from './mock/character/judy';
export * from './mock/character/peppa-pig';
export * from './mock/character/stock-expert';
export * from './mock/device';
export * from './mock/device-auth';
export * from './mock/device-log';
export * from './mock/device-mfr';
export * from './mock/device-seller';
export * from './mock/device-series';
export * from './mock/district.data';
export * from './mock/leads';
export * from './mock/material';
export * from './mock/namespace';
export * from './mock/order';
export * from './mock/payment';
export * from './mock/plan';
export * from './mock/preset-prompt';
export * from './mock/product';
export * from './mock/publish-message';
export * from './mock/report';
export * from './mock/reseller';
export * from './mock/leads';
export * from './mock/session';
export * from './mock/subscription';
export * from './mock/user';
export * from './mock/virtual-device';
export * from './mock/project';
export * from './mock/feedback';
export * from './mock/campaigns';
export * from './mock/device-gift-card';
export * from './mock/website-content';
export * from './mock/hourly-character-aggregations';
export * from './mock/hourly-character-aggregations-legancy';
export * from './mock/access-policy';
export * from './mock/miit-license';
type PalUserWithToken = PalUser & {
  token?: string;
};
type UserWithToken = User & {
  token?: string;
};

export const getUsersWithToken = async (needToken: boolean = false): Promise<PalUserWithToken[]> => {
  const usersResp = await auth.listUsers({ _limit: 1000, scope: PAL_USER_SCOPES.split(',') });
  const users = usersResp.data.filter((item) => item.username !== 'z8o7q');
  let list: PalUserWithToken[] = [];
  if (!needToken) {
    list = users;
  } else {
    for (const user of users) {
      const loginResp = await auth.login({
        body: {
          scope: BUBBLEPAL_NS,
          login: user.username,
          password: 'Hai12345',
        },
      });
      list.push({
        ...user,
        token: loginResp.data.token,
      });
    }
  }
  return list;
};

export const getEmployeeWithToken = async (needToken: boolean = false): Promise<UserWithToken[]> => {
  const usersResp = await auth.listUsers({ _limit: 1000, ns_scope: [CORP_NS] });
  const users = usersResp.data.filter((item) => item.username !== 'test' && item.username !== 'fcp-xwb');
  let list: UserWithToken[] = [];
  if (!needToken) {
    list = users;
  } else {
    for (const user of users) {
      const loginResp = await auth.login({
        body: {
          scope: ROOT_NS,
          login: user.username,
          password: 'Hai12345',
        },
      });
      list.push({
        ...user,
        token: loginResp.data.token,
      });
    }
  }
  return list;
};
