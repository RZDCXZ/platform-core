import { ClockCircleOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { LinkProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { toDeviceLogSourceText, toDeviceLogTypeText, useDeviceLog } from 'src/features/device-log';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type DeviceLogDetailLayoutProps = {
  entities: Entry[];
};

const DeviceLogDetailLayout: React.FC<DeviceLogDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [deviceLogState, getDeviceLog] = useDeviceLog(id);

  const { result: deviceLog, fetched, error } = deviceLogState;

  const refreshDeviceLog = () => {
    getDeviceLog(deviceLogState.request);
  };

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="设备日志" />;
  }

  const links: LinkProps[] = [
    {
      url: '#',
      label: '定位到列表页',
    },
  ];
  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: `${deviceLog.userId}-${toDeviceLogSourceText(deviceLog.source)}-${toDeviceLogTypeText(
            deviceLog.type
          )}`,
        }}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: deviceLog?.createAt && ymdhms(deviceLog?.createAt),
          updateAt: deviceLog?.updateAt && ymdhms(deviceLog?.updateAt),
        }}
        links={links}
        context={{ deviceLog, refreshDeviceLog }}
      />
    </>
  );
};

export default DeviceLogDetailLayout;
