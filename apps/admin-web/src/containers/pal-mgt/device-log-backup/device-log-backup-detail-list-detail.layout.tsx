import { ClockCircleOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { LinkProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { toDeviceLogSourceText, toDeviceLogTypeText } from 'src/features/device-log';
import { useDeviceLogFromBackup } from 'src/features/device-log-backup';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type DeviceLogDetailLayoutProps = {
  entities: Entry[];
};

const DeviceLogBackupDetailListDetailLayout: React.FC<DeviceLogDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { backupDeviceLogId, id } = useParams();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(backupDeviceLogId));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [deviceLogState] = useDeviceLogFromBackup({
    deviceLogBackupId: id,
    deviceLogId: backupDeviceLogId,
  });
  const { result: backupDeviceLog, fetched, error } = deviceLogState;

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
          label: `${backupDeviceLog.userId}-${toDeviceLogSourceText(backupDeviceLog.source)}-${toDeviceLogTypeText(
            backupDeviceLog.type
          )}`,
        }}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: backupDeviceLog?.createAt && ymdhms(backupDeviceLog?.createAt),
          updateAt: backupDeviceLog?.updateAt && ymdhms(backupDeviceLog?.updateAt),
        }}
        links={links}
        context={{ backupDeviceLog }}
      />
    </>
  );
};

export default DeviceLogBackupDetailListDetailLayout;
