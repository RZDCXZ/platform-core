import type {
  SessionWithToken as BaseSessionWithToken,
  MyInfo as BaseMyInfo,
} from '@haivivi/auth-sdk-ts-fetch';

import type { MyInfo, SessionWithToken } from './types';

/**
 * 转换 myInfo
 * @param myInfo - 用户信息
 * @returns myInfo
 */
export function toMyInfo(user: BaseMyInfo): MyInfo {
  return {
    id: user.id,
    phone: user.phone,
    avatar: user.avatar,
    intro: user.intro,
    data: user.data,
    email: user.email,
    language: user.language,
    lastSeenAt: user.lastSeenAt,
    lastLoginIp: user.lastLoginIp,
    nickname: user.nickname,
    ns: user.ns,
    phoneEncrypted: user.phoneEncrypted,
    registerIp: user.registerIp,
    registerRegion: user.registerRegion,
    roles: user.roles,
    super: user.super,
    username: user.username,
    scope: user.scope,
    dialingPrefix: user.phone,
    createAt: user.createAt,
    updateAt: user.updateAt,
    hasPassword: user.hasPassword,
  };
}

/**
 * 转换 session
 * @param sessionWithToken - 用户
 * @returns session
 */
export function toSessionWithToken(
  session: BaseSessionWithToken,
): SessionWithToken {
  const user = session.user;
  return {
    user: toMyInfo(user),
    id: session.id,
    acl: session.acl,
    expireAt: session.expireAt,
    key: session.key,
    tokenExpiresIn: session.tokenExpiresIn,
    createAt: session.createAt,
    updateAt: session.updateAt,
    token: session.token,
    tokenExpireAt: session.tokenExpireAt,
  };
}
