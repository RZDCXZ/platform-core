import { ListVoicesRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取声音资源列表
 * @param req 声音资源列表请求参数
 * @returns [state, listVoices]
 */
export const useVoiceList = (req: ListVoicesRequest = {}) => {
  const [state, listVoices] = useQuery(pal.listVoices, req);
  return [state, listVoices] as const;
};

/**
 * 获取声音资源详情
 * @param req 声音资源详情请求参数
 * @returns [state, Voice]
 */
export const useVoice = (voiceId: string) => {
  const [state, Voice] = useQuery(pal.getVoice, { voiceId });
  return [state, Voice] as const;
};

/**
 * Api Error
 */
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {};
