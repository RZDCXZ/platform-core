import { Card, Descriptions } from 'antd';
import { get } from 'lodash';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { AbnormalStates, toDeviceStatusText, toDeviceStockStatusText } from 'src/features/pms-device';
import { ymdhms } from 'src/lib/lang/time';

import { OutletContextData } from './type';

const DeviceInfoPage: React.FC = () => {
  const { device } = useOutletContext<OutletContextData>();
  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions
          labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
          contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
        >
          <Descriptions.Item label="设备 ID">{get(device, 'id', '--')}</Descriptions.Item>
          <Descriptions.Item label="设备SN">{get(device, 'sn', '--')}</Descriptions.Item>
          <Descriptions.Item label="SKU">{get(device, 'sku', '--')}</Descriptions.Item>
          <Descriptions.Item label="制造商">{get(device, 'mfr.mfrName', '--')}</Descriptions.Item>
          <Descriptions.Item label="销售渠道">{get(device, 'seller.sellerName', '--')}</Descriptions.Item>
          <Descriptions.Item label="系列">{get(device, 'series.seriesName', '--')}</Descriptions.Item>
          <Descriptions.Item label="批次时间">{get(device, 'mfrWeek', '--')}</Descriptions.Item>
          <Descriptions.Item label="保修天数">{get(device, 'guaranteeDays', '--')}</Descriptions.Item>
          <Descriptions.Item label="销售状态">{toDeviceStatusText(get(device, 'status'))}</Descriptions.Item>
          <Descriptions.Item label="库存状态">
            {toDeviceStockStatusText(get(device, 'stockState.status'))}
          </Descriptions.Item>
          <Descriptions.Item label="订单号">
            {device.salesOrderNo && device.salesOrderNo.length > 0 ? device.salesOrderNo.join(',') : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="IMEI">
            {device.imei && device.imei.length > 0 ? device.imei.join(', ') : '--'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
      <Card title="其他信息">
        <Descriptions
          labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
          contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
        >
          <Descriptions.Item label="最后活跃时间">
            {device.lastSeenAt ? ymdhms(device.lastSeenAt) : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="最后活跃IP">{get(device, 'lastSeenIp', '--')}</Descriptions.Item>
          <Descriptions.Item label="销毁时间">{device.destroyAt ? ymdhms(device.destroyAt) : '--'}</Descriptions.Item>
          <Descriptions.Item label="激活时间">{device.activateAt ? ymdhms(device.activateAt) : '--'}</Descriptions.Item>
          <Descriptions.Item label="激活IP">{get(device, 'activateIp', '--')}</Descriptions.Item>
          <Descriptions.Item label="异常状态">
            <AbnormalStates states={get(device, 'abnormalStates', [])} />
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default DeviceInfoPage;
