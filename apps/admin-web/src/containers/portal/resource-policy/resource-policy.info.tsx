import { Card, Descriptions, Image } from "antd";
import { Link, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import {
  toResourcePolicyResourceTypeText,
  toResourcePolicyResourceUrl,
  toResourcePolicyScopeLevelText,
  toResourcePolicyScopeUrl,
} from "src/features/resource-policy";

import { OutletContextData } from "./type";

const ResourcePolicyInfoPage: React.FC = () => {
  const { resourcePolicy } = useOutletContext<OutletContextData>();

  const scopeUrl = toResourcePolicyScopeUrl(resourcePolicy.scopeLevel, resourcePolicy.scope);
  const resourceUrl = toResourcePolicyResourceUrl(resourcePolicy.resourceType, resourcePolicy.resource);

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="策略 ID">{resourcePolicy.id}</Descriptions.Item>
          <Descriptions.Item label="标题">{resourcePolicy.title || "--"}</Descriptions.Item>
          <Descriptions.Item label="范围层级">
            {toResourcePolicyScopeLevelText(resourcePolicy.scopeLevel)}
          </Descriptions.Item>
          <Descriptions.Item label="范围">
            {scopeUrl ? <Link to={scopeUrl}>{resourcePolicy.scope}</Link> : resourcePolicy.scope}
          </Descriptions.Item>
          <Descriptions.Item label="资源类型">
            {toResourcePolicyResourceTypeText(resourcePolicy.resourceType)}
          </Descriptions.Item>
          <Descriptions.Item label="资源">
            {resourceUrl ? <Link to={resourceUrl}>{resourcePolicy.resource}</Link> : resourcePolicy.resource}
          </Descriptions.Item>
          <Descriptions.Item label="显示顺序">{resourcePolicy.displayOrder}</Descriptions.Item>
          <Descriptions.Item label="筛选参数">
            <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(resourcePolicy.filters, null, 2)} </pre>
          </Descriptions.Item>
          <Descriptions.Item label="描述">{resourcePolicy.description || "--"}</Descriptions.Item>
          <Descriptions.Item label="缩略图">
            {resourcePolicy.thumbnail ? <Image src={resourcePolicy.thumbnail} width={100} /> : "--"}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default ResourcePolicyInfoPage;
