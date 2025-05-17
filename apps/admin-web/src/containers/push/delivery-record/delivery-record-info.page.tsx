import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toDeliverfyRecordsStatusText } from 'src/features/push/delivery-record';

import { OutletContextData } from './type';

function DeliveryRecordInfoPage() {
  const { deliveryRecord } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="投递记录 ID">{deliveryRecord.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${deliveryRecord.project?.id}/info`}>{deliveryRecord.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="接收用户 ID">
            <Link to={`/organization/user/${deliveryRecord.userId}/info`}>{deliveryRecord.userId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="收件人 ID">
            <Link to={`/push/recipients/${deliveryRecord.recipientId}/info`}>{deliveryRecord.recipientId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="消息 ID">
            <Link to={`/push/messages/${deliveryRecord.messageId}/info`}>{deliveryRecord.messageId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="渠道 ID">
            <Link to={`/push/channels/${deliveryRecord.channelId}/info`}>{deliveryRecord.channelId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商 ID">
            <Link to={`/push/providers/${deliveryRecord.providerId}/info`}>{deliveryRecord.providerId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="投递状态">{toDeliverfyRecordsStatusText(deliveryRecord.status)}</Descriptions.Item>
          <Descriptions.Item label="设备 ID">{deliveryRecord.deviceId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="平台">{deliveryRecord.platform ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="提供商消息 ID">{deliveryRecord.providerMsgId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="错误代码">{deliveryRecord.errorCode ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="错误信息">{deliveryRecord.description ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送时间">{deliveryRecord.sendAt ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="送达时间">{deliveryRecord.deliveredAt ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="阅读时间">{deliveryRecord.readAt ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="重试次数">{deliveryRecord.retryCount ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="下次重试时间">{deliveryRecord.retryAt ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${deliveryRecord.createby}/info`}>{deliveryRecord.createby}</Link>
          </Descriptions.Item>
          {deliveryRecord.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${deliveryRecord.updateBy}/info`}>{deliveryRecord.updateBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default DeliveryRecordInfoPage;
