import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toSMSTemplateTypeText } from 'src/features/push/sms-template';

import { OutletContextData } from './type';

function SMSTemplateInfoPage() {
  const { smsTemplate } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="模版 ID">{smsTemplate.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${smsTemplate?.project?.id}/info`}>{smsTemplate?.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商 ID">
            <Link to={`/push/providers/${smsTemplate?.provider?.id}/info`}>{smsTemplate?.provider?.id ?? '--'}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商模版 ID">{smsTemplate.providerTemplateId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="模版名称">{smsTemplate.name ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="模版类型">{toSMSTemplateTypeText(smsTemplate.type) ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="模版描述">{smsTemplate.description ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="短信签名 ID">
            {smsTemplate?.smsSignature?.id ? (
              <Link to={`/push/sms-signatures/${smsTemplate.smsSignature.id}/info`}>{smsTemplate.smsSignature.id}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${smsTemplate.createBy}/info`}>{smsTemplate.createBy}</Link>
          </Descriptions.Item>
          {smsTemplate.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${smsTemplate.updateBy}/info`}>{smsTemplate.updateBy}</Link>
            </Descriptions.Item>
          )}
          {smsTemplate.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${smsTemplate.deleteBy}/info`}>{smsTemplate.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default SMSTemplateInfoPage;
