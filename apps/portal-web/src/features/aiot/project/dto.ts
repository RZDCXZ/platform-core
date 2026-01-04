import { User } from "@/features/user";

import { Project } from "./type";

import type { Project as BaseProject } from "@haivivi/aiot-sdk-ts-fetch";

export function toProject(
  project: BaseProject &
    Partial<{
      user?: User;
    }>,
): Project {
  return {
    createBy: project.createBy,
    updateBy: project.updateBy,
    name: project.name,
    key: project.key,
    shortId: project.shortId,
    desc: project.desc,
    owner: project.user! || project.owner,
    collaborators: project.collaborators,
    data: project.data,
    id: project.id,
    createAt: project.createAt,
    updateAt: project.updateAt,
  };
}
