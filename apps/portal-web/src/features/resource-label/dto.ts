import type { ResourceLabel as BaseResourceLabel } from '@haivivi/portal-sdk-ts-fetch';

import type { ResourceLabel } from './types';

/**
 * 转换标签
 * @param resource - 标签
 * @returns 标签
 */
export function toResourceLabel(resource: BaseResourceLabel): ResourceLabel {
  return {
    id: resource.id,
    name: resource.name,
    key: resource.key,
    description: resource.description,
    color: resource.color,
    resourceCount: resource.resourceCount,
    partner: resource.partner,
    createAt: resource.createAt,
    updateAt: resource.updateAt,
  };
}
