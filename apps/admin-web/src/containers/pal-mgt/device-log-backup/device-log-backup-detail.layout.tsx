import { ClockCircleOutlined } from '@ant-design/icons';
import { DeviceLogBackupStatus } from '@haivivi/pal-sdk-ts';
import { message, Popconfirm, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useDeviceLogBackup } from 'src/features/device-log-backup';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type CharacterDetailLayoutProps = {
  entities: Entry[];
};

const DeviceLogBackupDetailLayout: React.FC<CharacterDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [{ result: deviceLogBackup, fetched, error, request }, getDeviceLogBackup] = useDeviceLogBackup(id);

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');
  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="存档" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteDeviceLogBackup({ deviceLogBackupId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/logs/device-log-backup');
    });
  };
  const refreshDeviceLogBackup = () => {
    getDeviceLogBackup(request);
  };
  const handleSaveToDisk = (id: string) => {
    pal
      .saveToDisk({ deviceLogBackupId: id })
      .then(() => {
        message.success('保存成功');
        refreshDeviceLogBackup();
      })
      .catch((error) => {
        message.error('保存失败');
      });
  };
  const operators: OperatorProps[] = [
    {
      customOp: (
        <Popconfirm
          title="是否确认保存至硬盘？"
          onConfirm={() => handleSaveToDisk(deviceLogBackup.id)}
          okText="确定"
          cancelText="取消"
          disabled={deviceLogBackup.status === DeviceLogBackupStatus.CLOSE}
        >
          {/*eslint-disable-next-line jsx-a11y/anchor-is-valid*/}
          <a
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
            }}
            style={{ color: deviceLogBackup.status === DeviceLogBackupStatus.CLOSE ? '#bfbfbf' : '#000' }}
          >
            保存至硬盘
          </a>
        </Popconfirm>
      ),
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: `${deviceLogBackup.id}`,
        }}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: deviceLogBackup?.createAt && ymdhms(deviceLogBackup?.createAt),
          updateAt: deviceLogBackup?.updateAt && ymdhms(deviceLogBackup?.updateAt),
        }}
        operators={operators}
        context={{ deviceLogBackup, id }}
      />
    </>
  );
};

export default DeviceLogBackupDetailLayout;
