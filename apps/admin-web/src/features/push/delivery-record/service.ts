import type { DeliveryRecord as BaseDeliveryRecord } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toDeliveryRecord } from './dto';
import { CreateDeliveryRecordDto, ListDeliveryRecordQuery, PushDeliveryRecord } from './types';

/**
 * 列出项目
 * @param query - 查询条件
 * @returns 项目列表
 */
export async function listDeliveryRecords(
  query: ListDeliveryRecordQuery = {}
): Promise<IResponsePaginated<PushDeliveryRecord>> {
  const { limit = 10, offset = 0, sort, count, ...filter } = query;
  const res = await pushClient.get<BaseDeliveryRecord[]>({
    url: '/delivery-records',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });

  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseDeliveryRecord[];
  return {
    result: data.map(toDeliveryRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建项目
 * @param dto - 项目属性
 */
export async function createPushDeliveryRecord(dto: CreateDeliveryRecordDto): Promise<PushDeliveryRecord> {
  try {
    const res = await pushClient.post<BaseDeliveryRecord>({
      url: `/delivery-records`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toDeliveryRecord(res.data);
  } catch (error) {
    console.error('Failed to create project:', error);
    throw error;
  }
}

/**
 * 删除投递记录
 * @param id - ID
 */
export async function deleteDeliveryRecord(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/delivery-records/${id}`,
      path: {
        deliveryRecordId: id,
      },
    });
    console.log(`DeliveryRecord with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete delivery record:', error);
    throw error;
  }
}

/**
 * 撤回投递记录
 * @param id - ID
 */
export async function recallDeliveryRecord(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/delivery-records/${id}/@recall`,
      path: {
        deliveryRecordId: id,
      },
    });
    console.log(`DeliveryRecord with ID ${id} recalled successfully.`);
  } catch (error) {
    console.error('Failed to recall delivery record:', error);
    throw error;
  }
}

// 定义 channel 类型到 content key 的映射
// const channelMapping = {
//   APP_PUSH: 'appPush',
//   INBOX: 'inbox',
//   SMS: 'sms',
//   EMAIL: 'email',
// };

/**
 * 获取项目详情
 * @param id - ID
 * @returns 项目详情
 */
export async function getDeliveryRecord(id: string): Promise<PushDeliveryRecord | undefined> {
  const res = await pushClient.get<BaseDeliveryRecord>({
    url: `/delivery-records/${id}`,
    path: {
      searchCriteria: id,
    },
  });
  // 返回对应 channel 的 ID
  //const contentKey = channelMapping[res?.data.channel];

  //const channelId = res?.data.contents?.[contentKey]?.channel?.id || '';
  // return toDeliveryRecord(res.data);
  return {
    ...toDeliveryRecord(res.data),
  };
}

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    projectKey: '投递记录 KEY 重复',
  },
};
