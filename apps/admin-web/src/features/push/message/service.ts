import type { Message as BaseMessage } from '@haivivi/push-sdk-ts-fetch';

import { getSMSTemplate } from 'src/features/push/sms-template';
import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toMessage } from './dto';
import { CreateMessageDto, ListMessageQuery, Message, UpdateMessageDto } from './types';

/**
 * 列出消息
 * @param query - 查询条件
 * @returns 消息列表
 */
export async function listMessages(query: ListMessageQuery = {}): Promise<IResponsePaginated<Message>> {
  const { limit = 10, offset = 0, sort, count, ...filter } = query;
  const res = await pushClient.get<BaseMessage[]>({
    url: '/message',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseMessage[];
  return {
    result: data.map(toMessage),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建消息
 * @param dto - 消息属性
 */
export async function createMessage(dto: CreateMessageDto): Promise<Message> {
  try {
    console.log('CreateMessageDto', dto);
    const res = await pushClient.post<BaseMessage>({
      url: `/message`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toMessage(res.data);
  } catch (error) {
    console.error('Failed to create message:', error);
    throw error;
  }
}

/**
 * 删除消息
 * @param id - ID
 */
export async function deleteMessage(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/message/${id}`,
      path: {
        messageId: id,
      },
    });
    console.log(`Message with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete message:', error);
    throw error;
  }
}
/**
 * 恢复删除消息
 * @param id - ID
 */
export async function restoreMessage(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/message/${id}/@restore`,
      path: {
        messageId: id,
      },
    });
    console.log(`Message with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to restore message:', error);
    throw error;
  }
}

/**
 * 撤回消息
 * @param id - ID
 */
export async function recallMessage(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/message/${id}/@recall`,
      path: {
        messageId: id,
      },
    });
    console.log(`Message with ID ${id} recalled successfully.`);
  } catch (error) {
    console.error('Failed to recall message:', error);
    throw error;
  }
}

/**
 * 更新消息
 * @param id - ID
 * @param dto - 消息属性
 */
export async function updateMessage(id: string, dto: UpdateMessageDto): Promise<Message> {
  try {
    const res = await pushClient.patch<BaseMessage>({
      url: `/message/${id}`,
      path: {
        messageId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toMessage(res.data);
  } catch (error) {
    console.error('Failed to update message:', error);
    throw error;
  }
}

/**
 * 获取消息详情
 * @param id - ID
 * @returns 消息详情
 */
export async function getMessage(id: string): Promise<Message | undefined> {
  const res = await pushClient.get<BaseMessage>({
    url: `/message/${id}`,
    path: {
      messageId: id,
    },
  });
  return toMessage(res.data);
}

export async function checkSMSTemplateBelongProject(
  smsTemplateId: string,
  projectId: string
): Promise<{ success: boolean }> {
  try {
    const smsTemplate = await getSMSTemplate(smsTemplateId);
    if (!smsTemplate) return { success: false };
    return { success: smsTemplate.project.id === projectId };
  } catch (e) {
    return { success: false };
  }
}

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  PROJECT_DELETED: {
    projectId: '所属项目已被删除',
  },
  MESSAGE_EXPIRES_BEFORE_SCHEDULED: {
    expiresAt: '消息的过期时间不能早于发送时间，请调整时间后重试。',
  },
  MESSAGE_SCHEDULED_BEFORE_NOW: {
    scheduledAt: '消息的发送时间不能早于当前时间，请调整时间后重试。',
  },
  USER_NOT_FOUND: {
    recipients: '用户未找到',
  },
  SMS_SIGNATURE_NOT_IN_PROVIDER: {
    signature: '签名不在当前服务提供商的签名列表中，请选择有效的签名',
    channelConfig: '请检查SMS签名配置，确保选择的签名在服务提供商的可用列表中',
  },
  SMS_TEMPLATE_NOT_BELONG_PROJECT: {
    smsTemplateId: 'SMS模板不属于当前项目或不存在，请选择正确的模板',
    channelConfig: '请选择属于当前项目的SMS模板',
  },
  RECIPIENT_NOT_BELONG_PROJECT: {
    recipient: '部分收件人不属于当前项目或不存在，请检查收件人列表',
  },
  NO_PROVIDER_FOUND: {
    channelConfig: '未找到可用的服务提供商，请检查渠道配置或联系管理员',
  },
  NO_RECIPIENT_FOUND: {
    recipient: '未找到有效的收件人，请检查收件人配置或项目设置',
  },
  NO_DELIVERY_RECORD_CREATED: {
    general: '无法创建投递记录，请检查渠道配置和收件人联系方式',
  },
  RECIPIENT_MISSING_CONTACT_INFO: {
    recipient: '部分收件人缺少必要的联系方式（手机号或邮箱），请补充完整后重试',
    general: '收件人信息不完整：部分收件人缺少与所选渠道对应的联系方式',
  },
  APPPUSH_RECIPIENT_INVALID: {
    recipient: '收件人无法接收App推送通知。可能原因：收件人没有注册设备、设备缺少平台信息或没有支持该平台的服务提供商',
    general: '请确保收件人已注册设备并包含平台信息，且有对应的服务提供商支持',
  },
  QUEUE_OPERATION_FAILED: {
    messageQueue: '消息队列服务异常，请稍后重试或联系管理员',
    general: '消息调度失败：队列服务不可用',
  },
  MESSAGE_SCHEDULE_INVALID: {
    scheduledAt: '消息计划发送时间不能早于当前时间，请重新选择时间',
    general: '消息计划发送时间设置错误',
  },
  VALIDATE_FAILED: {
    'publish': '是否发布必须填写',
    'expiresAt': '过期时间必须大于当前时间和计划发布时间',
    'scheduledAt': '计划发布时间需要大于当前时间',
    'channelConfig': '渠道配置不完整，请检查所有必填字段',
    'channelConfig.*.channelConfig.signature': '签名不在服务提供商的签名列表中',
    'recipient': '收件人需要在所选的项目下',
    'projectId': '所属项目已被删除',
    'title': '消息标题不能为空',
    'content': '邮件内容不能为空',
    'smsTemplateId': 'SMS模板ID不能为空',
    'signature': 'SMS签名不能为空',
  },
  SMS_SIGNATURE_NOT_BELONG_PROJECT: {
    signature: '短信签名与项目不匹配',
  },
  SMS_SIGNATURE_NOT_FOUND: {
    signature: '短信签名不存在或者被删除',
  },
  SMS_SIGNATURE_PROVIDER_NOT_MATCH: {
    signature: '短信模板和短信签名的提供商不一致',
  },
};

/**
 * 统计消息状态
 * @param id - ID
 * @returns 消息详情
 */
export async function collectMessageStatus(id: string): Promise<Message> {
  try {
    const res = await pushClient.post<BaseMessage>({ url: `/message/${id}/@collectStatus` });
    return toMessage(res.data);
  } catch (error) {
    console.error('Failed to statistic message status:', error);
    throw error;
  }
}
