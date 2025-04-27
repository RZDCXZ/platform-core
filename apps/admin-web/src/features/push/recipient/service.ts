import type { Recipient as BaseRecipient } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';

import { toRecipient } from './dto';
import { CreateRecipientDto, Recipient } from './types';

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
