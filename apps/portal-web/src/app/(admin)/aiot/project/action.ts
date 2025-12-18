"use server";

import { revalidatePath } from "next/cache";

import { projectErrCodes } from "@/constants";
import {
  createProject,
  CreateProjectDto,
  deleteProject,
  updateProject,
  UpdateProjectDto,
} from "@/features/aiot/project";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createProjectAction = makeAction(
  async (dto: CreateProjectDto) => {
    const created = await createProject(dto);
    revalidatePath(routes.apps.aiot.project.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.create],
    },
    customErrorCodes: projectErrCodes,
  },
);

export const deleteProjectAction = makeAction(
  async (id: string) => {
    await deleteProject(id);
    revalidatePath(routes.apps.aiot.project.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.delete],
    },
    customErrorCodes: projectErrCodes,
  },
);

export const updateProjectAction = makeAction(
  async (id: string, data: UpdateProjectDto) => {
    const res = await updateProject(id, data);
    revalidatePath(routes.apps.aiot.project.index.path, "layout");
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.edit],
    },
    customErrorCodes: projectErrCodes,
  },
);
