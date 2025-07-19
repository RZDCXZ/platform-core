import { ListProjectGearsRequest } from '@haivivi/aiot-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { aiot } from 'src/services';

export const useGearsList = (req: ListProjectGearsRequest) => {
  const [state, listGears] = useQuery(aiot.listProjectGears, req);
  return [state, listGears] as const;
};

export const useGear = ({ projectKey, gearId }) => {
  const [state, getGear] = useQuery(aiot.getProjectGear, {
    projectSearchCriteria: `key:${projectKey}`,
    gearSearchCriteria: gearId,
  });
  return [state, getGear] as const;
};

export const useGearState = ({ projectKey, gearId }) => {
  const [state, getGearState] = useQuery(aiot.getGearState, {
    projectSearchCriteria: `key:${projectKey}`,
    gearSearchCriteria: gearId,
  });
  return [state, getGearState] as const;
};

export const GearApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    eid: 'eid已存在',
    sn: 'sn已存在',
  },
};
