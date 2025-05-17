import type { Channel as BaseChannel } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toChannel } from './dto';
import { Channel, CreateChannelDto, ListChannelQuery, UpdateChannelDto } from './types';

/**
 * 列出渠道
 * @param query - 查询条件
 * @returns 渠道列表
 */
export async function listChannels(query: ListChannelQuery = {}): Promise<IResponsePaginated<Channel>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<BaseChannel[]>({
    url: '/channels',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseChannel[];
  return {
    result: data.map(toChannel),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建渠道
 * @param dto - 渠道属性
 */
export async function createChannel(dto: CreateChannelDto): Promise<Channel> {
  try {
    const res = await pushClient.post<BaseChannel>({
      url: `/channels`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toChannel(res.data);
  } catch (error) {
    console.error('Failed to create channel:', error);
    throw error;
  }
}

/**
 * 删除渠道
 * @param id - ID
 */
export async function deleteChannel(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/channels/${id}`,
      path: {
        channelId: id,
      },
    });
    console.log(`Channel with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete channel:', error);
    throw error;
  }
}
/**
 * 恢复删除渠道
 * @param id - ID
 */
export async function restoreChannel(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/channels/${id}/@restore`,
      path: {
        channelId: id,
      },
    });
    console.log(`Channel with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete channel:', error);
    throw error;
  }
}

/**
 * 更新渠道
 * @param id - ID
 * @param dto - 渠道属性
 */
export async function updateChannel(id: string, dto: UpdateChannelDto): Promise<Channel> {
  try {
    const res = await pushClient.patch<BaseChannel>({
      url: `/channels/${id}`,
      path: {
        channelId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toChannel(res.data);
  } catch (error) {
    console.error('Failed to update channel:', error);
    throw error;
  }
}

/**
 * 获取渠道详情
 * @param id - ID
 * @returns 渠道详情
 */
export async function getChannel(id: string): Promise<Channel | undefined> {
  const res = await pushClient.get<BaseChannel>({
    url: `/channels/${id}`,
    path: {
      channelId: id,
    },
  });
  return toChannel(res.data);
}

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  PROVIDER_NOT_FOUND: {
    providerIds: '提供商不存在',
  },
  PROJECT_DELETED: {
    projectId: '所属项目已被删除',
  },
  PROJECT_NOT_MATCH: {
    providerIds: '提供商与项目不匹配',
  },
  DUPLICATE: {
    projectId: '同一项目下不能重复添加相同的渠道',
    name: '同一项目下不能重复添加相同的渠道',
  },
};
