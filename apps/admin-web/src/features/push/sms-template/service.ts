import type { SMSTemplate as BaseSMSTemplate } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toSMSTemplate } from './dto';
import { CreateSMSTemplateDto, ListSMSTemplatesQuery, SMSTemplate, UpdateSMSTemplateDto } from './types';

/**
 * 列出短信模板
 * @param query - 查询条件
 * @returns 短信模板列表
 */
export async function listSMSTemplates(query: ListSMSTemplatesQuery = {}): Promise<IResponsePaginated<SMSTemplate>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<BaseSMSTemplate[]>({
    url: '/sms-templates',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseSMSTemplate[];
  return {
    result: data.map(toSMSTemplate),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建短信模板
 * @param dto - 短信模板属性
 */
export async function createSMSTemplate(dto: CreateSMSTemplateDto): Promise<SMSTemplate> {
  try {
    const res = await pushClient.post<BaseSMSTemplate>({
      url: `/sms-templates`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toSMSTemplate(res.data);
  } catch (error) {
    console.error('Failed to create SMSTemplate:', error);
    throw error;
  }
}

/**
 * 删除短信模板
 * @param id - ID
 */
export async function deleteSMSTemplate(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/sms-templates/${id}`,
      path: {
        smsTemplateId: id,
      },
    });
    console.log(`SMSTemplate with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete SMSTemplate:', error);
    throw error;
  }
}
/**
 * 恢复删除短信模板
 * @param id - ID
 */
export async function restoreSMSTemplate(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/sms-templates/${id}/@restore`,
      path: {
        smsTemplateId: id,
      },
    });
    console.log(`SMSTemplate with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete SMSTemplate:', error);
    throw error;
  }
}

/**
 * 更新短信模板
 * @param id - ID
 * @param dto - 短信模板属性
 */
export async function updateSMSTemplate(id: string, dto: UpdateSMSTemplateDto): Promise<SMSTemplate> {
  try {
    const res = await pushClient.patch<BaseSMSTemplate>({
      url: `/sms-templates/${id}`,
      path: {
        smsTemplateId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toSMSTemplate(res.data);
  } catch (error) {
    console.error('Failed to update SMSTemplate:', error);
    throw error;
  }
}

/**
 * 获取短信模板详情
 * @param id - ID
 * @returns 短信模板详情
 */
export async function getSMSTemplate(id: string): Promise<SMSTemplate | undefined> {
  const res = await pushClient.get<BaseSMSTemplate>({
    url: `/sms-templates/${id}`,
    path: {
      smsTemplateId: id,
    },
  });
  return toSMSTemplate(res.data);
}

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  VALIDATE_FAILED: {
    providerId: '提供商 ID 无效',
  },
  PROJECT_NOT_MATCH: {
    providerId: '提供商与项目不匹配',
    smsSignatureId: '短信签名与项目不匹配',
  },
  PROJECT_DELETED: {
    projectId: '所属项目已被删除',
  },
  SMS_SIGNATURE_DELETED: {
    smsSignatureId: '短信签名已被删除',
  },
  SMS_SIGNATURE_NOT_FOUND: {
    smsSignatureId: '短信签名不存在',
  },
};
