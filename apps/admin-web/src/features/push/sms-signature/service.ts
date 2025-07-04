import type { SMSSignature as BaseSMSSignature } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toSMSSignature } from './dto';
import { CreateSMSSignatureDto, ListSMSSignaturesQuery, SMSSignature, UpdateSMSSignatureDto } from './types';

/**
 * 列出短信签名
 * @param query - 查询条件
 * @returns 短信签名列表
 */
export async function listSMSSignatures(query: ListSMSSignaturesQuery = {}): Promise<IResponsePaginated<SMSSignature>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<BaseSMSSignature[]>({
    url: '/sms-signatures',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseSMSSignature[];
  return {
    result: data.map(toSMSSignature),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建短信签名
 * @param dto - 短信签名属性
 */
export async function createSMSSignature(dto: CreateSMSSignatureDto): Promise<SMSSignature> {
  try {
    const res = await pushClient.post<BaseSMSSignature>({
      url: `/sms-signatures`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toSMSSignature(res.data);
  } catch (error) {
    console.error('Failed to create SMSSignature:', error);
    throw error;
  }
}

/**
 * 删除短信签名
 * @param id - ID
 */
export async function deleteSMSSignature(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/sms-signatures/${id}`,
      path: {
        smsSignatureId: id,
      },
    });
    console.log(`SMSSignature with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete SMSSignature:', error);
    throw error;
  }
}
/**
 * 恢复删除短信签名
 * @param id - ID
 */
export async function restoreSMSSignature(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/sms-signatures/${id}/@restore`,
      path: {
        smsSignatureId: id,
      },
    });
    console.log(`SMSSignature with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete SMSSignature:', error);
    throw error;
  }
}

/**
 * 更新短信签名
 * @param id - ID
 * @param dto - 短信签名属性
 */
export async function updateSMSSignature(id: string, dto: UpdateSMSSignatureDto): Promise<SMSSignature> {
  try {
    const res = await pushClient.patch<BaseSMSSignature>({
      url: `/sms-signatures/${id}`,
      path: {
        smsSignatureId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toSMSSignature(res.data);
  } catch (error) {
    console.error('Failed to update SMSSignature:', error);
    throw error;
  }
}

/**
 * 获取短信签名详情
 * @param id - ID
 * @returns 短信签名详情
 */
export async function getSMSSignature(id: string): Promise<SMSSignature | undefined> {
  const res = await pushClient.get<BaseSMSSignature>({
    url: `/sms-signatures/${id}`,
    path: {
      smsSignatureId: id,
    },
  });
  return toSMSSignature(res.data);
}

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  PROJECT_NOT_MATCH: {
    providerId: '提供商与项目不匹配',
  },
  PROVIDER_NOT_FOUND: {
    providerId: '提供商 ID 无效',
  },
  PROJECT_DELETED: {
    projectId: '所属项目已被删除',
  },
  DUPLICATE: {
    name: '签名名称在项目内重复',
  },
};
