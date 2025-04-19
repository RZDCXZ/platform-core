import type { User as BaseUser } from '@haivivi/auth-sdk-ts-fetch';

import type { User } from './types';

/**
 * 转换 user
 * @param user - sdk 中的 user
 * @returns user
 */
export function toUser(user: BaseUser): User {
  return {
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
    registerIp: user.registerIp,
    registerRegion: user.registerRegion,
    roles: user.roles?.filter((role) => role.startsWith('pt:')) || [], // filter all roles not starting with pt:
    super: user.super,
    username: user.username,
    scope: user.scope,
    dialingPrefix: user.dialingPrefix,
    identity: user.identity,
    id: user.id,
    createAt: user.createAt,
    updateAt: user.updateAt,
  };
}
