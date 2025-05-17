import type { Recipient as BaseRecipient } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toRecipient } from './dto';
import { CreateRecipientDto, ListRecipientQuery, Recipient, UpdateRecipientDto } from './types';

/**
 * 创建收件人
 * @param dto - 收件人属性
 */
export async function createRecipient(dto: CreateRecipientDto): Promise<Recipient> {
  try {
    const res = await pushClient.post<BaseRecipient>({
      url: `/recipients`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toRecipient(res.data);
  } catch (error) {
    console.error('Failed to create recipient:', error);
    throw error;
  }
}

/**
 * 查询收件人
 * @param dto - 收件人属性
 */
export async function listRecipients(query: ListRecipientQuery = {}): Promise<IResponsePaginated<BaseRecipient>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<Recipient[]>({
    url: '/recipients',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as Recipient[];
  return {
    result: data.map(toRecipient),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 获取收件人详情
 * @param id - ID
 * @returns 收件人详情
 */
export async function getRecipient(searchCriteria: string): Promise<Recipient | undefined> {
  const res = await pushClient.get<Recipient>({
    url: `/recipients/${searchCriteria}`,
    path: {
      searchCriteria: searchCriteria,
    },
  });
  return toRecipient(res.data);
}
/**
 * 删除收件人
 * @param id - ID
 */
export async function deleteRecipient(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/recipients/${id}`,
      path: {
        recipientId: id,
      },
    });
    console.log(`recipient with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete recipient:', error);
    throw error;
  }
}
/**
 * 恢复删除收件人
 * @param id - ID
 */
export async function restoreRecipient(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/recipients/${id}/@restore`,
      path: {
        recipientId: id,
      },
    });
    console.log(`recipient with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete recipient:', error);
    throw error;
  }
}

/**
 * 更新收件人
 * @param id - ID
 * @param dto - 收件人属性
 */
export async function updateRecipient(id: string, dto: UpdateRecipientDto): Promise<Recipient> {
  try {
    const res = await pushClient.patch<BaseRecipient>({
      url: `/recipients/${id}`,
      path: {
        recipientId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toRecipient(res.data);
  } catch (error) {
    console.error('Failed to update recipient:', error);
    throw error;
  }
}
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  PROJECT_DELETED: {
    projectId: '所属项目已被删除',
  },
  DUPLICATE: {
    userId: '用户 ID 重复',
  },
  VALIDATE_FAILED: {
    userId: '用户 ID 无效',
  },
};
