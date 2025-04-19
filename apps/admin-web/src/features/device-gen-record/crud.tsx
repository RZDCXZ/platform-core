import { ListDeviceGenRecordsRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

export const useDeviceGenRecords = (req: ListDeviceGenRecordsRequest) => {
  const [state, listDeviceGenRecords] = useQuery(pms.listDeviceGenRecords, req);

  return [state, listDeviceGenRecords] as const;
};
