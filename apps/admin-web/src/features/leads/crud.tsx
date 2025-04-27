import { ListLeadsRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * 获取列表
 * @param req 列表请求参数
 * @returns [state, listLeads]
 */
export const useLeadsList = (req: ListLeadsRequest = {}) => {
  const [state, listLeads] = useQuery(pms.listLeads, req);
  return [state, listLeads] as const;
};
