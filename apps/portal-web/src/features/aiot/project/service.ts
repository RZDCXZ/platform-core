"use server";

import { aiot } from "src/lib/sdk";

import { getMyInfo } from "@/features/auth/service";
import { listUsers } from "@/features/user/service";
import type { User } from "@/features/user/types";
import { IResponsePaginated } from "@/types/actions";

import { toProject } from "./dto";
import {
  CreateProjectDto,
  ListProjectQuery,
  Project,
  UpdateProjectDto,
} from "./type";

export async function listProjects(
  query: ListProjectQuery = {},
): Promise<IResponsePaginated<Project>> {
  const { limit, offset, sort, count, ...rest } = query;
  const res = await aiot.listProjects({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");

  // 批量查询用户信息
  let users: User[] = [];
  const ownerIds = res.data
    .map((project) => project.owner)
    .filter((id): id is string => !!id);

  if (ownerIds.length > 0) {
    const userResponse = await listUsers({
      id: ownerIds,
      limit: ownerIds.length,
    });
    users = userResponse.result;
  }

  const result = res.data.map((project) => {
    const ownerUser = project.owner
      ? users.find((u) => u.id === project.owner)
      : undefined;

    return {
      ...toProject({
        ...project,
        id: project.id!,
        user: ownerUser,
      }),
    };
  });

  return {
    result: result,
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createProject(dto: CreateProjectDto): Promise<Project> {
  const myInfo = await getMyInfo();
  const res = await aiot.createProject({
    body: dto,
    headers: {
      "run-as": myInfo.id,
    },
  });
  return toProject(res.data);
}

export async function deleteProject(id: string): Promise<void> {
  await aiot.deleteProject({
    path: {
      projectSearchCriteria: id,
    },
  });
}

export async function updateProject(
  id: string,
  data: UpdateProjectDto,
): Promise<Project> {
  const res = await aiot.updateProject({
    path: {
      projectSearchCriteria: id,
    },
    body: data,
  });
  return toProject(res.data);
}

export async function getProject(projectId: string): Promise<Project> {
  const res = await aiot.getProject({
    path: {
      projectSearchCriteria: projectId,
    },
  });
  return toProject(res.data);
}
