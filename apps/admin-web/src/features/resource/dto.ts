import type { Resource as BaseResource } from '@haivivi/portal-sdk-ts-fetch';

import type { Resource } from './types';

/**
 * 转换资源
 * @param resource - 资源
 * @returns 资源
 */
export function toResource(resource: BaseResource): Resource {
  return {
    id: resource.id,
    name: resource.name,
    url: resource.url,
    contentType: resource.contentType,
    labels: resource.labels,
    partner: resource.partner,
    key: resource.key,
    createAt: resource.createAt,
    updateAt: resource.updateAt,
    settings: resource.settings,
  };
}
