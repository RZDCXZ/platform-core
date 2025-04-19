import { LaptopOutlined } from '@ant-design/icons';
import { DeviceLogType } from '@haivivi/pal-sdk-ts';
import { message, Popconfirm, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, LinkProps, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { PAL_BU } from 'src/config';
import { useVirtualDevice } from 'src/features/pal-virtual-device';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type VirtualDeviceDetailLayoutProps = {
  entities: Entry[];
};

const VirtualDeviceDetailLayout: React.FC<VirtualDeviceDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');
  const navigate = useNavigate();

  const [virtualDeviceState, getVirtualDevice] = useVirtualDevice(id);

  const { result: virtualDevice, fetched, error } = virtualDeviceState;

  if (!fetched) return <Spin />;

  if (error) {
    return <ErrorBoundary error={error} resourceName="虚拟设备" />;
  }

  const handleUnbind = (id: string) => {
    pal.unbindDevice({ virtualDeviceId: id }).then(() => {
      message.success('解绑成功');
      handleRefresh();
    });
  };

  const handleRefresh = () => {
    getVirtualDevice({ virtualDeviceId: id });
  };

  const handleDelete = (id: string) => {
    pal.deleteVirtualDevice({ virtualDeviceId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/virtual-devices');
    });
  };

  const links: LinkProps[] = [
    {
      url: `/pal/users/${virtualDevice?.uid}/info`,
      label: '用户信息',
      disabled: !Boolean(virtualDevice?.uid),
    },
    {
      // 这里存入的是 aiot 的 gear id，无法直接跳转至 pms 的详情页
      url: `/product-mgt/devices/devices-list?bu=${PAL_BU}&sn=${virtualDevice?.deviceSn}`,
      label: '物理设备',
      disabled: !Boolean(virtualDevice?.gearId),
    },
    {
      url: `/pal/achievement-schedule?_offset=0&virtualDeviceId=${virtualDevice?.id}`,
      label: '成就进度',
      disabled: !Boolean(virtualDevice?.id),
    },
    {
      url: `/pal/logs/device-log-timeline?_offset=0&types=${DeviceLogType.AIOT_INPUT_MESSAGE}&types=${DeviceLogType.AITO_OUTPUT_MESSAGE}&virtualDeviceIds=${virtualDevice?.id}`,
      label: '对话日志',
      disabled: !Boolean(virtualDevice?.id),
    },
    {
      url: `/pal/logs/device-log-timeline?_offset=0&virtualDeviceIds=${virtualDevice?.id}`,
      label: '全部日志',
      disabled: !Boolean(virtualDevice?.id),
    },
    {
      url: `/pal/membership/gear-checkin?_offset=0&virtualDeviceId=${id}`,
      label: '设备打卡记录',
      disabled: !Boolean(id),
    },
  ];

  const operators: OperatorProps[] = [
    {
      url: `/pal/virtual-devices/edit/${id}`,
      label: '编辑',
    },
    virtualDevice?.gearId
      ? {
          customOp: (
            <Popconfirm title="是否确认解绑？" onConfirm={() => handleUnbind(id)} okText="确定" cancelText="取消">
              {/*eslint-disable-next-line jsx-a11y/anchor-is-valid*/}
              <a rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                解除绑定
              </a>
            </Popconfirm>
          ),
        }
      : {
          url: `/pal/virtual-devices/bind/${id}`,
          label: '绑定设备',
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
          label: '虚拟设备',
          content: virtualDevice?.child ? virtualDevice?.child.name + "'s " + virtualDevice?.name : virtualDevice?.name,
        }}
        icon={<LaptopOutlined />}
        time={{
          createAt: virtualDevice?.createAt && ymdhms(virtualDevice?.createAt),
          updateAt: virtualDevice?.updateAt && ymdhms(virtualDevice?.updateAt),
        }}
        links={links}
        operators={operators}
        context={{ virtualDevice }}
      />
    </>
  );
};

export default VirtualDeviceDetailLayout;
