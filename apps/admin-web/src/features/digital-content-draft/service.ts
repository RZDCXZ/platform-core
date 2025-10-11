import { DigitalContentDraft as BaseDigitalContentDraft } from '@haivivi/portal-sdk-ts-fetch';

import { portalClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toDigitalContentDraft } from './dto';
import {
  AssignToDigitalContentDraftDto,
  CreateDigitalContentDraftDto,
  DigitalContentDraft,
  DigitalContentDraftStatus,
  ListDigitalContentDraftQuery,
  UpdateDigitalContentDraftDto,
} from './types';

/**
 * 列出数字内容评审
 * @param query - 查询条件
 * @returns 数字内容评审列表
 */
export async function listDigitalContentDraft(
  query: ListDigitalContentDraftQuery = {}
): Promise<IResponsePaginated<DigitalContentDraft>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portalClient.get<BaseDigitalContentDraft[]>({
    url: '/digital-content-drafts',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseDigitalContentDraft[];
  return {
    result: data.map(toDigitalContentDraft),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建数字内容评审
 * @param dto - 数字内容评审属性
 */
export async function createDigitalContentDraft(dto: CreateDigitalContentDraftDto): Promise<DigitalContentDraft> {
  try {
    const res = await portalClient.post<BaseDigitalContentDraft>({
      url: `/digital-content-drafts`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toDigitalContentDraft(res.data);
  } catch (error) {
    console.error('Failed to create digitalContentDraft:', error);
    throw error;
  }
}

/**
 * 删除数字内容评审
 * @param id - ID
 */
export async function deleteDigitalContentDraft(id: string): Promise<void> {
  try {
    await portalClient.delete({
      url: `/digital-content-drafts/${id}`,
      path: {
        digitalContentDraftId: id,
      },
    });
    console.log(`DigitalContentDraft with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete digitalContentDraft:', error);
    throw error;
  }
}

/**
 * 更新数字内容评审
 * @param id - ID
 * @param dto - 数字内容评审属性
 */
export async function updateDigitalContentDraft(
  id: string,
  dto: UpdateDigitalContentDraftDto
): Promise<DigitalContentDraft> {
  try {
    const res = await portalClient.patch<BaseDigitalContentDraft>({
      url: `/digital-content-drafts/${id}`,
      path: {
        digitalContentDraftId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toDigitalContentDraft(res.data);
  } catch (error) {
    console.error('Failed to update digitalContentDraft:', error);
    throw error;
  }
}

/**
 * 获取数字内容评审详情
 * @param id - ID
 * @returns 数字内容评审详情
 */
export async function getDigitalContentDraft(id: string): Promise<DigitalContentDraft | undefined> {
  const res = await portalClient.get<BaseDigitalContentDraft>({
    url: `/digital-content-drafts/${id}`,
    path: {
      digitalContentDraftId: id,
    },
  });
  return toDigitalContentDraft(res.data);
}

/**
 * 更新数字内容评审状态
 * @param id - ID
 * @param status - 新状态
 * @returns 更新后的数字内容评审
 */
export async function updateDigitalContentDraftStatus(
  id: string,
  status: DigitalContentDraftStatus
): Promise<DigitalContentDraft> {
  try {
    const res = await portalClient.post<BaseDigitalContentDraft>({
      url: `/digital-content-drafts/${id}/@updateStatus`,
      path: {
        digitalContentDraftId: id,
      },
      body: { status },
    });
    return toDigitalContentDraft(res.data);
  } catch (error) {
    console.error('Failed to update digitalContentDraft status:', error);
    throw error;
  }
}

export async function updateAssignTo(id: string, dto: AssignToDigitalContentDraftDto) {
  try {
    const res = await portalClient.post<BaseDigitalContentDraft>({
      url: `/digital-content-drafts/${id}/@assign`,
      path: {
        digitalContentDraftId: id,
      },
      body: dto,
    });
    return toDigitalContentDraft(res.data);
  } catch (error) {
    console.error('Failed to assign to digitalContentDraft:', error);
    throw error;
  }
}

export const digitalContentDraftApiErrorMap: { [key: string]: { [key: string]: string } } = {
  USER_NOT_FOUND: {
    assignTo: '评审人不存在',
  },
  VALIDATE_FAILED: {
    assignTo: '请输入有效的评审人 ID',
  },
  INVALID_CUT_META: {
    'audioTrackMetadata.cutPrefixMillisec': '截取时间无效: 播放开始时间 < 播放结束时间 <= 总时长',
    'audioTrackMetadata.cutSuffixMillisec': '截取时间无效: 播放开始时间 < 播放结束时间 <= 总时长',
    'audioTrackMetadata.durationMillisec': '截取时间无效: 播放开始时间 < 播放结束时间 <= 总时长',
  },
};
