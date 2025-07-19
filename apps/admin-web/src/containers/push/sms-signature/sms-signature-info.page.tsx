import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

function SMSSignatureInfoPage() {
  const { smsSignature } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="短信签名 ID">{smsSignature.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${smsSignature?.project?.id}/info`}>{smsSignature?.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商 ID">
            <Link to={`/push/providers/${smsSignature?.provider?.id}/info`}>{smsSignature?.provider?.id ?? '--'}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商签名 ID">{smsSignature.signatureId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="签名名称">{smsSignature.name ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="签名描述">{smsSignature.description ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${smsSignature.createBy}/info`}>{smsSignature.createBy}</Link>
          </Descriptions.Item>
          {smsSignature.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${smsSignature.updateBy}/info`}>{smsSignature.updateBy}</Link>
            </Descriptions.Item>
          )}
          {smsSignature.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${smsSignature.deleteBy}/info`}>{smsSignature.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default SMSSignatureInfoPage;
