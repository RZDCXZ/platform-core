import { Project as BaseProject } from "@haivivi/push-sdk-ts-fetch";

import { PushProject } from "./types";

export function toPushProject(project: BaseProject): PushProject {
  return {
    id: project.id,
    status: project.status,
    key: project.key,
    name: project.name,
    description: project.description,
    icon: project.icon,
    bundleId: project.bundleId,
    createAt: project.createAt,
    updateAt: project.updateAt,
    createBy: project.createBy,
    updateBy: project.updateBy,
    deleteAt: project.deleteAt,
    deleteBy: project.deleteBy,
  };
}
