import type { Project as BaseProject } from '@haivivi/push-sdk-ts-fetch';

import type { PushProject, PushProjectStatus } from './types';

export function toProject(project: BaseProject): PushProject {
  return {
    status: project.status,
    projectKey: project.projectKey,
    name: project.name,
    description: project.description,
    icon: project.icon,
    id: project.id,
    // partner: project.partner,
    createAt: project.createAt,
    updateAt: project.updateAt,
    deleteAt: project.deleteAt,
    createBy: project.createBy,
    updateBy: project.updateBy,
    deleteBy: project.deleteBy,
  };
}

export const pushProjectStatusUiList = [
  { value: 'ENABLED', text: '启用' },
  { value: 'DISABLED', text: '禁用' },
];
export const toPushProjectStatusText = (status: PushProjectStatus) =>
  pushProjectStatusUiList.find((item) => item.value === status)?.text;
