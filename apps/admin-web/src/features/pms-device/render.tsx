import { Device, DeviceAbnormalState, GetDeviceBySnRequest } from '@haivivi/pms-sdk-ts';
import { Flex, Tag } from 'antd';
import { type JSX } from 'react';

import { ApiState } from 'src/lib/react-api';

import { deviceAbnormalStatsUiList, useDeviceBySn } from './crud';

export const DeviceSnProvider: React.FC<{
  sn: string;
  children: (state: ApiState<GetDeviceBySnRequest, Device>) => JSX.Element;
}> = ({ sn, children }) => {
  const [state] = useDeviceBySn(sn);
  return <>{children(state)}</>;
};

export const AbnormalState: React.FC<{ state: DeviceAbnormalState }> = ({ state }) => {
  const item = deviceAbnormalStatsUiList.find((item) => item.value === state);
  if (!item) {
    return null;
  }
  if (item.uiType === 'tag') {
    return (
      <Tag color={item.color} style={{ color: '#000000' }}>
        {item.text}
      </Tag>
    );
  }
  return <div style={{ color: item.color }}>{item.text}</div>;
};

export const AbnormalStates: React.FC<{ states: DeviceAbnormalState[] }> = ({ states }) => {
  return (
    <Flex gap={5}>
      {states.map((state) => (
        <AbnormalState state={state} />
      ))}
    </Flex>
  );
};
