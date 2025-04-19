import { LaptopOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useDevice } from 'src/features/pms-device';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pms } from 'src/services';

type DeviceDetailLayoutProps = {
  entities: Entry[];
};

const DeviceDetailLayout: React.FC<DeviceDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [deviceState, getDevice] = useDevice(id);

  const { result: device, fetched, loading, error } = deviceState;

  const handleRefresh = () => {
    getDevice({ deviceIdOrSN: id });
  };

  const handleCalcAbnormalStates = () => {
    pms.calcDeviceAbnormalStates({ deviceIdOrSN: id }).then(() => {
      message.success('异常状态已更新');
      handleRefresh();
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/devices/devices-list/edit/${id}`,
      label: '编辑',
      disabled: !Boolean(id),
    },
    {
      url: `/product-mgt/devices/devices-list/modify-recently-used/${id}`,
      label: '修改最近使用属性',
      disabled: !Boolean(id),
    },
    {
      url: `/product-mgt/devices/devices-list/modify-status/${id}`,
      label: '修改销售状态',
      disabled: !Boolean(id),
    },
    {
      url: `/product-mgt/devices/devices-list/modify-activation/${id}`,
      label: '修改激活属性',
      disabled: !Boolean(id),
    },
    {
      url: `/product-mgt/devices/devices-list/modify-sales-order-no/${id}`,
      label: '关联销售订单号',
      disabled: !Boolean(id),
    },
    {
      disabled: !Boolean(id),
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            handleCalcAbnormalStates();
          }}
        >
          计算异常状态
        </a>
      ),
    },
  ];
  if (!fetched || loading) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="设备" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '设备名称',
          content: device?.name,
        }}
        icon={<LaptopOutlined />}
        time={{
          createAt: device?.createAt && ymdhms(device?.createAt),
          updateAt: device?.updateAt && ymdhms(device?.updateAt),
        }}
        operators={operators}
        context={{ device }}
      />
    </>
  );
};

export default DeviceDetailLayout;
