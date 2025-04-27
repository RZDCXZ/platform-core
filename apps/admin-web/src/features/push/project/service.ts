import type { Project as BaseProject } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toProject } from './dto';
import { CreatePushProjectDto, ListPushProjectQuery, PushProject, UpdatePushProjectDto } from './types';

/**
 * 列出项目
 * @param query - 查询条件
 * @returns 项目列表
 */
export async function listPushProjects(query: ListPushProjectQuery = {}): Promise<IResponsePaginated<PushProject>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<BaseProject[]>({
    url: '/projects',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseProject[];
  return {
    result: data.map(toProject),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建项目
 * @param dto - 项目属性
 */
export async function createPushProject(dto: CreatePushProjectDto): Promise<PushProject> {
  try {
    const res = await pushClient.post<BaseProject>({
      url: `/projects`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toProject(res.data);
  } catch (error) {
    console.error('Failed to create project:', error);
    throw error;
  }
}

/**
 * 删除项目
 * @param id - ID
 */
export async function deletePushProject(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/projects/${id}`,
      path: {
        projectId: id,
      },
    });
    console.log(`Project with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete project:', error);
    throw error;
  }
}
/**
 * 恢复删除项目
 * @param id - ID
 */
export async function restorePushProject(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/projects/${id}/@restore`,
      path: {
        projectId: id,
      },
    });
    console.log(`Project with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete project:', error);
    throw error;
  }
}

// /**
//  * 更新项目
//  * @param id - ID
//  * @param dto - 项目属性
//  */
export async function updateProject(id: string, dto: UpdatePushProjectDto): Promise<PushProject> {
  try {
    const res = await pushClient.patch<BaseProject>({
      url: `/projects/${id}`,
      path: {
        projectId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toProject(res.data);
  } catch (error) {
    console.error('Failed to update project:', error);
    throw error;
  }
}

/**
 * 获取项目详情
 * @param id - ID
 * @returns 项目详情
 */
export async function getPushProject(id: string): Promise<PushProject | undefined> {
  const res = await pushClient.get<BaseProject>({
    url: `/projects/${id}`,
    path: {
      searchCriteria: id,
    },
  });
  return toProject(res.data);
}
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    projectKey: '项目 KEY 重复',
  },
};
