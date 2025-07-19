import { Card, Descriptions } from 'antd';
import iso6391 from 'iso-639-1';
import { Link, useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

export function RecipientInfoPage() {
  const { recipient } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${recipient.project?.id}/info`}>{recipient.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="用户 ID">{recipient.userId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="电子邮箱">{recipient.email ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="手机号码">{recipient.phone ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="语言">
            {recipient?.lang
              ? recipient.lang
                  .map((langCode) => iso6391.getNativeName(langCode))
                  .filter((name) => name)
                  .join(', ')
              : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${recipient.createBy}/info`}>{recipient.createBy}</Link>
          </Descriptions.Item>
          {recipient.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${recipient.updateBy}/info`}>{recipient.updateBy}</Link>
            </Descriptions.Item>
          )}
          {recipient.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${recipient.deleteBy}/info`}>{recipient.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default RecipientInfoPage;
