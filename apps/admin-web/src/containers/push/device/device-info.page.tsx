import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

export function DeviceInfoPage() {
  const { device } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="用户设备 ID">{device.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${device.project?.id}/info`}>{device.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="用户 ID">
            <Link to={`/organization/user/${device.userId}/info`}>{device.userId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商 ID">
            <Link to={`/push/providers/${device.providerId}/info`}>{device.providerId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="推送令牌">{device.deviceToken ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="设备平台">{device.platform ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="设备型号类型">{device.deviceModel ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${device.createby}/info`}>{device.createby}</Link>
          </Descriptions.Item>
          {device.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${device.updateBy}/info`}>{device.updateBy}</Link>
            </Descriptions.Item>
          )}
          {device.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${device.deleteBy}/info`}>{device.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default DeviceInfoPage;
