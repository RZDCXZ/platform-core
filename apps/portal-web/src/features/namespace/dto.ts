import type { Namespace as BaseNamespace } from '@haivivi/auth-sdk-ts-fetch';

import type { Namespace } from './types';

/**
 * 转换 namesapce
 * @param namespace - sdk 中的 namespace
 * @returns namespace
 */
export function toNamespace(namespace: BaseNamespace): Namespace {
  return {
    data: namespace.data,
    desc: namespace.desc,
    labels: namespace.labels,
    name: namespace.name,
    key: namespace.key,
    parent: namespace.parent,
    isScope: namespace.isScope,
    ns: namespace.ns,
    registerDefaultRoles: namespace.registerDefaultRoles?.filter((role) =>
      role.startsWith('pt:'),
    ),
    passwordRegExp: namespace.passwordRegExp,
    id: namespace.id,
    createAt: namespace.createAt,
    updateAt: namespace.updateAt,
  };
}
