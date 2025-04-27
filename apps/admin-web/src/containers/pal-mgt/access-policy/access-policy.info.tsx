import { Card, Descriptions, Image } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import {
  toAccessPolicyResourceTypeText,
  toAccessPolicyResourceUrl,
  toAccessPolicyScopeLevelText,
  toAccessPolicyScopeUrl,
} from 'src/features/access-policy/crud';

import { OutletContextData } from './type';

const AccessPolicyInfoPage: React.FC = () => {
  const { accessPolicy } = useOutletContext<OutletContextData>();

  const scopeUrl = toAccessPolicyScopeUrl(accessPolicy.scopeLevel, accessPolicy.scope);
  const resourceUrl = toAccessPolicyResourceUrl(accessPolicy.resourceType, accessPolicy.resource);

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="策略 ID">{accessPolicy.id}</Descriptions.Item>
          <Descriptions.Item label="标题">{accessPolicy.title || '--'}</Descriptions.Item>
          <Descriptions.Item label="范围层级">
            {toAccessPolicyScopeLevelText(accessPolicy.scopeLevel)}
          </Descriptions.Item>
          <Descriptions.Item label="范围">
            {scopeUrl ? <Link to={scopeUrl}>{accessPolicy.scope}</Link> : accessPolicy.scope}
          </Descriptions.Item>
          <Descriptions.Item label="资源类型">
            {toAccessPolicyResourceTypeText(accessPolicy.resourceType)}
          </Descriptions.Item>
          <Descriptions.Item label="资源">
            {resourceUrl ? <Link to={resourceUrl}>{accessPolicy.resource}</Link> : accessPolicy.resource}
          </Descriptions.Item>
          <Descriptions.Item label="显示顺序">{accessPolicy.displayOrder}</Descriptions.Item>
          <Descriptions.Item label="筛选参数">
            <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(accessPolicy.filters, null, 2)} </pre>
          </Descriptions.Item>
          <Descriptions.Item label="描述">{accessPolicy.discription || '--'}</Descriptions.Item>
          <Descriptions.Item label="缩略图">
            {accessPolicy.thumbnail ? <Image src={accessPolicy.thumbnail} width={100} /> : '--'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default AccessPolicyInfoPage;
